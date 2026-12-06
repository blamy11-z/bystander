import { SOURCES, type ScenarioBase } from './types';

// IFRC Guidelines 2025 — "Burns": cool with running water at least 10, ideally 20 minutes;
// no ice; remove jewellery not stuck; access EMS for large/deep/face/chemical/electric/flame burns;
// cover (not wrap) with wet cloth or cling wrap; watch for hypothermia in children.
// (ERC 2021 First Aid also recommends at least 20 min; ERC 2025 no longer covers burns.)
export const burns: ScenarioBase = {
  id: 'burns',
  title: { en: 'Burn', ru: 'Ожог' },
  keywords: {
    en: ['burn', 'burned', 'burnt', 'scald', 'fire', 'boiling water'],
    ru: ['ожог', 'обжёгся', 'обжегся', 'ошпарился', 'огонь', 'кипяток'],
  },
  steps: [
    {
      text: { en: 'Move away from the heat source if it is safe. Put out flames.', ru: 'Уберите источник жара, если это безопасно. Потушите огонь.' },
    },
    {
      text: {
        en: 'Cool the burn under cool running water for 20 minutes (at least 10). No ice.',
        ru: 'Охлаждайте ожог под прохладной проточной водой 20 минут (минимум 10). Без льда.',
      },
      timer: {
        seconds: 1200,
        label: { en: 'Cooling', ru: 'Охлаждение' },
        done: { en: 'Twenty minutes of cooling done.', ru: 'Двадцать минут охлаждения прошли.' },
      },
    },
    {
      text: { en: 'Take off rings, watches and clothing near the burn — unless stuck to the skin.', ru: 'Снимите кольца, часы и одежду рядом с ожогом — если не прилипли к коже.' },
    },
    {
      text: {
        en: 'Call the emergency number if the burn is large, deep, on the face, throat or genitals, or from chemicals, electricity or flames.',
        ru: 'Звоните в скорую, если ожог большой, глубокий, на лице, шее или половых органах, или от химии, тока или пламени.',
      },
      action: 'call',
    },
    {
      text: { en: 'Cover loosely with cling film or a clean wet cloth. Do not wrap tightly around a limb. Do not pop blisters.', ru: 'Накройте пищевой плёнкой или чистой влажной тканью, не обматывая туго. Пузыри не прокалывайте.' },
    },
    {
      text: { en: 'Keep the person warm, especially a child — cooling a large burn can make them too cold.', ru: 'Следите, чтобы человек не замёрз, особенно ребёнок: при большом ожоге охлаждение опасно переохлаждением.' },
    },
  ],
  source: SOURCES.ifrc,
};
