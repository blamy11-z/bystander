import { SOURCES, type ScenarioBase } from './types';

// ERC Guidelines 2025 First Aid — "Choking in an adult person".
export const choking: ScenarioBase = {
  id: 'choking',
  title: { en: 'Choking', ru: 'Подавился' },
  keywords: {
    en: ['choking', 'choke', 'cannot breathe', 'stuck in throat', 'heimlich'],
    ru: ['подавился', 'поперхнулся', 'задыхается', 'застряло в горле', 'геймлих'],
  },
  steps: [
    {
      text: { en: 'Ask: “Are you choking?” If they can cough, tell them to keep coughing.', ru: 'Спросите: «Вы подавились?» Если человек может кашлять — пусть кашляет.' },
    },
    {
      text: {
        en: 'Cannot cough or speak? Lean them forward and give up to 5 sharp blows between the shoulder blades with the heel of your hand.',
        ru: 'Не может кашлять и говорить? Наклоните вперёд и нанесите до 5 резких ударов основанием ладони между лопаток.',
      },
    },
    {
      text: {
        en: 'Still stuck? Stand behind, put a fist between the navel and the ribs, grab it with your other hand and pull sharply in and up — up to 5 times.',
        ru: 'Не помогло? Встаньте сзади, кулак — между пупком и рёбрами, обхватите его другой рукой и резко надавите внутрь и вверх — до 5 раз.',
      },
    },
    {
      text: { en: 'Keep alternating 5 back blows and 5 abdominal thrusts. Call the emergency number.', ru: 'Чередуйте 5 ударов по спине и 5 толчков в живот. Звоните в скорую.' },
      action: 'call',
    },
    {
      text: { en: 'Do not sweep blindly inside the mouth with your fingers.', ru: 'Не лезьте пальцами в рот вслепую.' },
    },
    {
      text: { en: 'If they become unresponsive, lay them down and start CPR.', ru: 'Если человек потерял сознание — уложите его и начинайте реанимацию.' },
      action: 'cpr',
    },
    {
      text: { en: 'Even if it worked, they should see a doctor: the thrusts can cause injuries.', ru: 'Даже если помогло, нужно показаться врачу: толчки могут повредить органы.' },
    },
  ],
  source: SOURCES.firstAid,
};
