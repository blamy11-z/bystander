import { SOURCES, type ScenarioBase } from './types';

// ERC Guidelines 2025 First Aid — "Stroke": use a stroke assessment scale (FAST / BE-FAST)
// to shorten time to recognition and call for help. Recovery position per "Recovery position".
export const stroke: ScenarioBase = {
  id: 'stroke',
  title: { en: 'Stroke', ru: 'Инсульт' },
  keywords: {
    en: ['stroke', 'face drooping', 'slurred speech', 'arm weakness', 'numb'],
    ru: ['инсульт', 'перекосило лицо', 'невнятная речь', 'слабость в руке', 'онемела'],
  },
  steps: [
    {
      text: { en: 'Face: ask them to smile. Does one side droop?', ru: 'Лицо: попросите улыбнуться. Одна сторона опущена?' },
    },
    {
      text: { en: 'Arms: ask them to raise both arms. Does one drift down?', ru: 'Руки: попросите поднять обе руки. Одна опускается?' },
    },
    {
      text: { en: 'Speech: ask them to repeat a simple sentence. Is it slurred or strange?', ru: 'Речь: попросите повторить простую фразу. Речь невнятная или странная?' },
    },
    {
      text: { en: 'Time: any one of these signs — call the emergency number right now. Note when the symptoms started.', ru: 'Время: хотя бы один признак — сразу звоните в скорую. Запомните, когда начались симптомы.' },
      action: 'call',
    },
    {
      text: {
        en: 'Stay with them and keep them comfortable. If they become unresponsive but breathe normally, roll them onto their side.',
        ru: 'Оставайтесь рядом, устройте удобно. Если потеряет сознание, но дышит нормально — переверните на бок.',
      },
      action: 'recovery',
    },
  ],
  source: SOURCES.firstAid,
};
