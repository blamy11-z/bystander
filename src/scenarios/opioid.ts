import { SOURCES, type ScenarioBase } from './types';

// ERC Guidelines 2025 First Aid — "Opioid overdose": recognise slow/irregular/absent breathing,
// extreme drowsiness, pinpoint pupils; if unresponsive and not breathing normally, call and start CPR;
// intranasal naloxone; follow package instructions for repeat dose; reassess.
export const opioid: ScenarioBase = {
  id: 'opioid',
  title: { en: 'Overdose', ru: 'Передозировка' },
  keywords: {
    en: ['overdose', 'opioid', 'heroin', 'fentanyl', 'naloxone', 'narcan'],
    ru: ['передозировка', 'передоз', 'героин', 'фентанил', 'налоксон', 'наркотики'],
  },
  steps: [
    {
      text: {
        en: 'Signs: very slow or no breathing, cannot be woken, tiny pupils.',
        ru: 'Признаки: очень редкое или нет дыхания, не просыпается, зрачки-точки.',
      },
    },
    {
      text: { en: 'Call the emergency number on speaker.', ru: 'Звоните в скорую по громкой связи.' },
      action: 'call',
    },
    {
      text: { en: 'Not breathing normally? Start CPR now.', ru: 'Не дышит нормально? Начинайте реанимацию.' },
      action: 'cpr',
    },
    {
      text: { en: 'If there is naloxone nasal spray, give it. Follow the package for a second dose.', ru: 'Если есть назальный спрей налоксона — введите. Повторную дозу — по инструкции на упаковке.' },
    },
    {
      text: { en: 'Breathing normally? Roll them onto their side and keep checking the breathing.', ru: 'Дышит нормально? Переверните на бок и продолжайте следить за дыханием.' },
      action: 'recovery',
    },
  ],
  source: SOURCES.firstAid,
};
