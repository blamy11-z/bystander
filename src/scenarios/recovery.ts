import { SOURCES, type ScenarioBase } from './types';

// ERC Guidelines 2025 First Aid — "Recovery position" and Table 3 (ABCDE):
// lateral position for decreased responsiveness of non-traumatic cause, breathing normally;
// not for agonal breathing or trauma; keep reassessing breathing.
export const recovery: ScenarioBase = {
  id: 'recovery',
  title: { en: 'Unresponsive but breathing', ru: 'Без сознания, но дышит' },
  keywords: {
    en: ['breathing but unconscious', 'fainted', 'passed out', 'recovery position', 'drunk'],
    ru: ['дышит но без сознания', 'потерял сознание', 'обморок', 'на бок', 'пьяный'],
  },
  steps: [
    {
      text: { en: 'Call the emergency number and put the phone on speaker.', ru: 'Позвоните в скорую и включите громкую связь.' },
      action: 'call',
    },
    {
      text: {
        en: 'If they fell from a height or were hit (a car, a fall, a blow), do not move them unless they are in danger. Keep the head and neck still.',
        ru: 'Если человек упал с высоты или его ударило (авария, падение, удар), не двигайте его, если нет опасности. Держите голову и шею неподвижно.',
      },
    },
    {
      text: {
        en: 'Otherwise roll them onto their side: near arm out at a right angle, far hand under their cheek, bend the far knee, and pull them towards you.',
        ru: 'Иначе переверните на бок: ближнюю руку отведите под прямым углом, дальнюю ладонь — под щёку, согните дальнее колено и потяните человека на себя.',
      },
      action: 'recovery',
    },
    {
      text: { en: 'Tilt the head back slightly so the airway stays open.', ru: 'Слегка запрокиньте голову, чтобы дыхательные пути оставались открыты.' },
    },
    {
      text: {
        en: 'Keep checking the breathing. If it stops or becomes gasping, roll them on their back and start CPR.',
        ru: 'Постоянно проверяйте дыхание. Если оно остановилось или стало хрипами — переверните на спину и начинайте реанимацию.',
      },
      action: 'cpr',
    },
  ],
  source: SOURCES.firstAid,
};
