import { describe, expect, it } from 'vitest';
import { matchCommand, matchScenario } from '../src/voice/intent';

describe('matchScenario', () => {
  it.each([
    ['он не дышит', 'ru', 'cpr'],
    ["He's not breathing!", 'en', 'cpr'],
    ['подавился', 'ru', 'choking'],
    ['Сильно идёт кровь', 'ru', 'bleeding'],
    ['обжёгся кипятком', 'ru', 'burns'],
    ['лицо перекосило', 'ru', 'stroke'],
    ['she burned her hand', 'en', 'burns'],
    ['he is choking on food', 'en', 'choking'],
    ['у него судороги', 'ru', 'seizure'],
    ['an allergic reaction', 'en', 'anaphylaxis'],
    ['он упал в обморок', 'ru', 'recovery'],
    ['¡No respira!', 'es', 'cpr'],
    ['se está atragantando', 'es', 'choking'],
    ['il ne respire pas', 'fr', 'cpr'],
    ['elle s’est brûlée', 'fr', 'burns'],
    ['er atmet nicht mehr', 'de', 'cpr'],
    ['sie hat einen krampfanfall', 'de', 'seizure'],
    ['ele não respira', 'pt', 'cpr'],
    ['está sangrando muito', 'pt', 'bleeding'],
    ['on nie oddycha', 'pl', 'cpr'],
    ['zadławił się', 'pl', 'choking'],
    ['він не дихає', 'uk', 'cpr'],
    ['сильна кровотеча', 'uk', 'bleeding'],
  ] as const)('"%s" → %s', (text, lang, id) => {
    expect(matchScenario(text, lang)).toBe(id);
  });

  it('returns null for unrelated speech', () => {
    expect(matchScenario('бла бла', 'ru')).toBeNull();
    expect(matchScenario('what a nice day', 'en')).toBeNull();
    expect(matchScenario('', 'en')).toBeNull();
  });

  it('prefers CPR when several scenarios match', () => {
    expect(matchScenario('он подавился и не дышит', 'ru')).toBe('cpr');
    expect(matchScenario('there is blood and he is not breathing', 'en')).toBe('cpr');
  });

  it('a more specific phrase beats priority: unconscious but breathing is the recovery position', () => {
    expect(matchScenario('он без сознания, но дышит', 'ru')).toBe('recovery');
    expect(matchScenario('unconscious but breathing', 'en')).toBe('recovery');
    expect(matchScenario('он без сознания', 'ru')).toBe('cpr');
  });

  it('an explicit "not breathing" always means CPR', () => {
    expect(matchScenario('он без сознания, но не дышит', 'ru')).toBe('cpr');
    expect(matchScenario('unconscious but not breathing', 'en')).toBe('cpr');
  });

  it('prefers choking over bleeding, and bleeding over burns', () => {
    expect(matchScenario('подавился, кровь изо рта', 'ru')).toBe('choking');
    expect(matchScenario('burn with blood', 'en')).toBe('bleeding');
  });
});

describe('matchCommand', () => {
  it.each([
    ['дальше', 'ru', 'next'],
    ['Next', 'en', 'next'],
    ['повтори', 'ru', 'repeat'],
    ['say that again', 'en', 'repeat'],
    ['назад', 'ru', 'back'],
    ['go back', 'en', 'back'],
    ['стоп', 'ru', 'stop'],
    ['вызови скорую', 'ru', 'call'],
    ['call an ambulance', 'en', 'call'],
    ['siguiente', 'es', 'next'],
    ['répète', 'fr', 'repeat'],
    ['weiter', 'de', 'next'],
    ['voltar', 'pt', 'back'],
    ['powtórz', 'pl', 'repeat'],
    ['далі', 'uk', 'next'],
    ['wezwij pogotowie', 'pl', 'call'],
  ] as const)('"%s" → %s', (text, lang, cmd) => {
    expect(matchCommand(text, lang)).toBe(cmd);
  });

  it('returns null for anything else', () => {
    expect(matchCommand('бла бла', 'ru')).toBeNull();
    expect(matchCommand('hello there', 'en')).toBeNull();
  });
});
