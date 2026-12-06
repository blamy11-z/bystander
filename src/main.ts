import '@fontsource-variable/atkinson-hyperlegible-next';
import '@fontsource-variable/golos-text';
import './styles.css';
import { unlockAudioOnGesture } from './audio';
import { getSettings } from './settings';
import { register, startRouter } from './ui/router';
import { cprScreen } from './ui/screens/cpr';
import { emergencyScreen } from './ui/screens/emergency';
import { homeScreen } from './ui/screens/home';
import { installScreen, listenForInstallPrompt } from './ui/screens/install';
import { settingsScreen } from './ui/screens/settings';
import { trainingScreen } from './ui/screens/training';
import { videoScreen } from './ui/screens/video';
import { cacheVoice } from './voice/cache';

document.documentElement.lang = getSettings().lang;

register('home', homeScreen);
register('settings', settingsScreen);
register('emergency', emergencyScreen);
register('cpr', cprScreen);
register('video', videoScreen);
register('training', trainingScreen);
register('install', installScreen);
listenForInstallPrompt();

// iOS only allows audio to start inside a user gesture: unlock it on the first touches.
unlockAudioOnGesture();

startRouter();

// Save the voice of the chosen language for offline use, once the page has settled.
setTimeout(() => void cacheVoice(getSettings().lang), 1500);
