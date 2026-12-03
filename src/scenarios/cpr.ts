import { SOURCES, type Scenario } from './types';

// ERC Guidelines 2025 Adult BLS — "Concise resuscitation guidelines for all responders":
// Recognising cardiac arrest; Alerting the emergency services; High quality chest compressions;
// Rescue breaths; AED. Depth 5–6 cm and rate 100–120/min are the guideline's own values.
export const cpr: Scenario = {
  id: 'cpr',
  title: { en: 'Not breathing — CPR', ru: 'Не дышит — реанимация' },
  keywords: {
    en: ['not breathing', 'cardiac arrest', 'collapsed', 'unconscious', 'cpr', 'heart attack', 'no pulse'],
    ru: ['не дышит', 'остановка сердца', 'не отвечает', 'без сознания', 'реанимация', 'сердце', 'нет пульса'],
  },
  steps: [
    {
      text: { en: 'Make sure it is safe to approach: traffic, fire, electricity, water.', ru: 'Убедитесь, что подходить безопасно: дорога, огонь, ток, вода.' },
    },
    {
      text: { en: 'Tap their shoulders and shout loudly: “Are you OK?”', ru: 'Потрясите за плечи и громко спросите: «Вы меня слышите?»' },
    },
    {
      text: { en: 'No response? Call the emergency number now and put the phone on speaker.', ru: 'Не отвечает? Звоните в скорую сейчас и включите громкую связь.' },
      action: 'call',
    },
    {
      text: {
        en: 'Tilt the head back, lift the chin and look for normal breathing for up to 10 seconds. Gasping or slow, noisy breaths are NOT normal. If in doubt, start CPR.',
        ru: 'Запрокиньте голову, поднимите подбородок и до 10 секунд смотрите, дышит ли человек нормально. Редкие хрипы и всхлипы — это НЕ дыхание. Сомневаетесь — начинайте реанимацию.',
      },
      say: { en: 'Look for normal breathing for up to 10 seconds. If in doubt, start CPR.', ru: 'Смотрите на дыхание до 10 секунд. Сомневаетесь — начинайте.' },
      timer: {
        seconds: 10,
        label: { en: 'Check breathing', ru: 'Проверка дыхания' },
        done: { en: 'Ten seconds. Not breathing normally? Start CPR.', ru: 'Десять секунд. Не дышит нормально? Начинайте реанимацию.' },
      },
    },
    {
      text: { en: 'Breathing normally? Do not start CPR — roll them onto their side instead.', ru: 'Дышит нормально? Реанимацию не начинайте — переверните на бок.' },
      action: 'recovery',
    },
    {
      text: { en: 'If anyone else is here, send them to bring a defibrillator (AED).', ru: 'Если рядом кто-то есть, пошлите за дефибриллятором (АНД).' },
    },
    {
      text: {
        en: 'Heel of one hand in the centre of the chest, other hand on top, fingers interlocked, arms straight. Push hard, about 5–6 cm, 100–120 times a minute. Let the chest come back up fully.',
        ru: 'Основание ладони — в центр груди, вторая ладонь сверху, пальцы в замок, руки прямые. Давите сильно, на 5–6 см, 100–120 раз в минуту. Давайте груди полностью подняться.',
      },
      say: { en: 'Push hard and fast in the centre of the chest. Follow my beat.', ru: 'Давите сильно и быстро в центр груди. Под мой ритм.' },
      action: 'cpr',
    },
    {
      text: {
        en: 'Trained in rescue breaths? Give 30 compressions, then 2 breaths. Not trained? Keep pushing without stopping.',
        ru: 'Умеете делать вдохи? 30 нажатий, затем 2 вдоха. Не умеете — давите без остановки.',
      },
    },
    {
      text: { en: 'When the AED arrives, switch it on and do what it says.', ru: 'Когда принесут АНД, включите его и выполняйте его команды.' },
    },
    {
      text: { en: 'Do not stop until professionals take over or the person starts breathing normally.', ru: 'Не останавливайтесь, пока не приедут медики или человек не начнёт нормально дышать.' },
    },
  ],
  source: SOURCES.bls,
};
