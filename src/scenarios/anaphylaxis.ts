import { SOURCES, type ScenarioBase } from './types';

// ERC Guidelines 2025 First Aid — "Anaphylaxis": call 112, seated or lying position,
// IM adrenaline autoinjector in the outer thigh ASAP, second dose if symptoms persist after 5 min.
export const anaphylaxis: ScenarioBase = {
  id: 'anaphylaxis',
  title: { en: 'Severe allergic reaction', ru: 'Тяжёлая аллергия' },
  keywords: {
    en: ['allergy', 'allergic', 'anaphylaxis', 'swelling', 'epipen', 'bee sting'],
    ru: ['аллергия', 'анафилаксия', 'отёк', 'отек', 'эпипен', 'укус пчелы'],
  },
  steps: [
    {
      text: {
        en: 'Signs: noisy breathing or wheezing, swelling of lips or tongue, rash, feeling faint — often right after a food or a sting.',
        ru: 'Признаки: шумное или свистящее дыхание, отёк губ или языка, сыпь, слабость — часто сразу после еды или укуса.',
      },
    },
    {
      text: { en: 'Call the emergency number now.', ru: 'Сейчас же звоните в скорую.' },
      action: 'call',
    },
    {
      text: { en: 'Keep them sitting or lying down. Do not let them stand up or walk.', ru: 'Пусть сидит или лежит. Не давайте вставать и ходить.' },
    },
    {
      text: {
        en: 'If they have an adrenaline auto-injector, help them use it in the outer thigh straight away.',
        ru: 'Если есть автоинъектор адреналина — сразу помогите уколоть в наружную сторону бедра.',
      },
    },
    {
      text: { en: 'No better after 5 minutes? Give a second dose if there is one.', ru: 'Через 5 минут не лучше? Введите вторую дозу, если она есть.' },
      timer: {
        seconds: 300,
        label: { en: 'Since first dose', ru: 'После первой дозы' },
        done: { en: 'Five minutes since the first dose. No better? Give the second dose.', ru: 'Пять минут после первой дозы. Не лучше? Введите вторую.' },
      },
    },
    {
      text: { en: 'If they become unresponsive and are not breathing normally, start CPR.', ru: 'Если потеряет сознание и не дышит нормально — начинайте реанимацию.' },
      action: 'cpr',
    },
  ],
  source: SOURCES.firstAid,
};
