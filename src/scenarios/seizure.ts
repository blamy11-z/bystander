import { SOURCES, type ScenarioBase } from './types';

// IFRC Guidelines 2025 — "Seizure", first aid steps 1–5 and "Access help":
// protect from harm, padding under head, do not restrain, nothing in the mouth,
// access EMS if > 5 consecutive minutes / first seizure / injured / not regaining responsiveness / in doubt;
// after: check breathing, side position if breathing normally, otherwise CPR.
export const seizure: ScenarioBase = {
  id: 'seizure',
  title: { en: 'Seizure', ru: 'Судороги' },
  keywords: {
    en: ['seizure', 'fit', 'convulsions', 'epilepsy', 'shaking'],
    ru: ['судороги', 'припадок', 'эпилепсия', 'конвульсии', 'трясёт'],
  },
  steps: [
    {
      text: { en: 'Move hard or sharp objects away. Do not hold the person down.', ru: 'Уберите твёрдые и острые предметы. Не удерживайте человека.' },
    },
    {
      text: { en: 'Put something soft under the head. Loosen anything tight around the neck.', ru: 'Подложите под голову что-то мягкое. Ослабьте тесную одежду на шее.' },
    },
    {
      text: { en: 'Put nothing in their mouth.', ru: 'Ничего не кладите в рот.' },
    },
    {
      text: {
        en: 'Time it. If it lasts more than 5 minutes, it is the first seizure, they are injured or you are in doubt — call the emergency number.',
        ru: 'Засеките время. Если дольше 5 минут, это первый приступ, человек травмирован или вы сомневаетесь — звоните в скорую.',
      },
      say: { en: 'I am timing the seizure. If it lasts more than 5 minutes, call for help.', ru: 'Засекаю время. Если дольше 5 минут — звоните в скорую.' },
      timer: {
        seconds: 300,
        label: { en: 'Seizure time', ru: 'Длительность приступа' },
        done: { en: 'Five minutes. If the seizure has not stopped, call the emergency number now.', ru: 'Пять минут. Если судороги не прекратились — звоните в скорую сейчас.' },
      },
      action: 'call',
    },
    {
      text: { en: 'When the shaking stops, check the breathing. Breathing normally? Roll them onto their side.', ru: 'Когда судороги прекратятся, проверьте дыхание. Дышит нормально? Переверните на бок.' },
      action: 'recovery',
    },
    {
      text: { en: 'Not breathing normally? Start CPR.', ru: 'Не дышит нормально? Начинайте реанимацию.' },
      action: 'cpr',
    },
  ],
  source: SOURCES.ifrc,
};
