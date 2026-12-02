import type { Lang } from '../settings';
import { SCENARIOS, type ScenarioId } from '../scenarios';

export type Command = 'next' | 'back' | 'repeat' | 'stop' | 'call';

/** When speech matches several scenarios, the most time-critical one wins. */
const PRIORITY: readonly ScenarioId[] = [
  'cpr', 'choking', 'bleeding', 'anaphylaxis', 'opioid', 'stroke', 'seizure', 'burns', 'recovery',
];

const COMMANDS: Record<Lang, [Command, string[]][]> = {
  en: [
    ['next', ['next', 'continue', 'done', 'go on']],
    ['back', ['back', 'previous']],
    ['repeat', ['repeat', 'again', 'pardon']],
    ['stop', ['stop', 'pause', 'quiet']],
    ['call', ['call', 'ambulance', 'emergency number']],
  ],
  ru: [
    ['next', ['дальше', 'далее', 'следующий', 'готово', 'продолжай']],
    ['back', ['назад', 'предыдущий', 'вернись']],
    ['repeat', ['повтори', 'еще раз', 'не понял']],
    ['stop', ['стоп', 'пауза', 'хватит', 'тихо']],
    ['call', ['позвони', 'звони', 'вызови', 'скорую', 'скорая']],
  ],
};

export function normalize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/['’]/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .split(' ')
    .filter(Boolean);
}

// Russian is highly inflected ("кипяток" / "кипятком"), English mildly ("burn" / "burned"):
// a keyword word matches a spoken word that shares its first five letters, and a short
// keyword word (4 letters) matches as a prefix. Shorter words ("не", "cut") must match exactly.
function wordMatches(key: string, spoken: string): boolean {
  if (key.length >= 5) return spoken.startsWith(key.slice(0, 5));
  if (key.length === 4) return spoken.startsWith(key);
  return spoken === key;
}

function phraseMatches(phrase: string, words: string[]): boolean {
  return normalize(phrase).every((k) => words.some((w) => wordMatches(k, w)));
}

const NEGATIONS = new Set(['не', 'нет', 'not', 'no']);

/**
 * The most specific phrase wins (more matched words), so "unconscious but breathing"
 * opens the recovery position rather than CPR. Ties go to the most time-critical scenario.
 * A CPR phrase with a negation ("not breathing", "нет пульса") always wins.
 */
export function matchScenario(text: string, lang: Lang): ScenarioId | null {
  const words = normalize(text);
  if (words.length === 0) return null;
  let best: ScenarioId | null = null;
  let bestScore = 0;
  for (const id of PRIORITY) {
    for (const k of SCENARIOS[id].keywords[lang]) {
      if (!phraseMatches(k, words)) continue;
      const kw = normalize(k);
      if (id === 'cpr' && kw.some((w) => NEGATIONS.has(w))) return 'cpr';
      if (kw.length > bestScore) { best = id; bestScore = kw.length; }
    }
  }
  return best;
}

export function matchCommand(text: string, lang: Lang): Command | null {
  const words = normalize(text);
  if (words.length === 0) return null;
  for (const [cmd, phrases] of COMMANDS[lang]) {
    if (phrases.some((p) => phraseMatches(p, words))) return cmd;
  }
  return null;
}
