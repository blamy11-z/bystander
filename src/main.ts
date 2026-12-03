import './styles.css';
import { unlockAudio } from './audio';
import { getSettings } from './settings';
import { h } from './ui/dom';
import { register, startRouter } from './ui/router';
import { cprScreen } from './ui/screens/cpr';
import { emergencyScreen } from './ui/screens/emergency';
import { homeScreen } from './ui/screens/home';
import { settingsScreen } from './ui/screens/settings';
import { trainingScreen } from './ui/screens/training';
import { videoScreen } from './ui/screens/video';

document.documentElement.lang = getSettings().lang;

register('home', homeScreen);
register('settings', settingsScreen);
register('emergency', emergencyScreen);
register('cpr', cprScreen);
register('video', videoScreen);
register('training', trainingScreen);
for (const id of ['install'] as const) {
  register(id, () => ({ el: h('main', { class: 'screen' }, h('p', {}, id)) }));
}

// iOS only allows audio to start inside a user gesture: unlock it on the first touch.
for (const ev of ['pointerdown', 'keydown'] as const) window.addEventListener(ev, unlockAudio, { once: true, capture: true });

startRouter();
