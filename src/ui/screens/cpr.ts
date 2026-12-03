import { currentNumber } from '../../emergency/current';
import { t } from '../../i18n';
import { getSettings } from '../../settings';
import { createCallButton } from '../callButton';
import { backBar, testModeBanner } from '../chrome';
import { createCoach } from '../coach';
import { h } from '../dom';
import type { Screen } from '../router';

/** CPR during a real emergency: call button on top, coach below. */
export const cprScreen: Screen = () => {
  const { lang, testMode } = getSettings();
  const coach = createCoach(lang);
  let lock: { release(): Promise<void> } | null = null;
  const nav = navigator as unknown as { wakeLock?: { request(type: 'screen'): Promise<{ release(): Promise<void> }> } };
  nav.wakeLock?.request('screen').then((l) => { lock = l; }).catch(() => {});
  const el = h('main', { class: 'screen screen-emergency' },
    testModeBanner(),
    backBar(t('coach.title', lang)),
    createCallButton(currentNumber().number, testMode, lang),
    coach.el,
  );
  return { el, dispose: () => { coach.dispose(); void lock?.release().catch(() => {}); } };
};
