import { SOURCES, type ScenarioBase } from './types';

// ERC Guidelines 2025 First Aid — "Control of life-threatening bleeding".
export const bleeding: ScenarioBase = {
  id: 'bleeding',
  title: { en: 'Severe bleeding', ru: 'Сильное кровотечение' },
  keywords: {
    en: ['bleeding', 'blood', 'cut', 'wound', 'stabbed', 'tourniquet'],
    ru: ['кровотечение', 'кровь', 'порез', 'рана', 'ножевое', 'жгут'],
  },
  steps: [
    {
      text: { en: 'Press hard directly on the wound with your hand. Use gloves or a plastic bag if you have them.', ru: 'Сильно прижмите рану рукой. Если есть перчатки или пакет — используйте.' },
    },
    {
      text: { en: 'Call the emergency number on speaker while you keep pressing.', ru: 'Позвоните в скорую по громкой связи, не отпуская рану.' },
      action: 'call',
    },
    {
      text: {
        en: 'Push a dressing or clean cloth into the wound and press firmly on top. Do not lift it to check.',
        ru: 'Вложите в рану бинт или чистую ткань и плотно прижмите сверху. Не поднимайте, чтобы проверить.',
      },
    },
    {
      text: {
        en: 'Arm or leg still bleeding heavily? Put a tourniquet above the wound and tighten until the bleeding stops. Note the time.',
        ru: 'Рука или нога всё ещё сильно кровит? Наложите жгут выше раны и затягивайте, пока кровь не остановится. Запомните время.',
      },
    },
    {
      text: { en: 'Once the bleeding is controlled, bandage firmly. Keep the person warm and lying down.', ru: 'Когда кровь остановится, туго забинтуйте. Уложите человека и не дайте замёрзнуть.' },
    },
  ],
  source: SOURCES.firstAid,
};
