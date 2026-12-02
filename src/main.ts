import './styles.css';
import { getSettings } from './settings';
import { h } from './ui/dom';
import { register, startRouter } from './ui/router';
import { homeScreen } from './ui/screens/home';
import { settingsScreen } from './ui/screens/settings';

document.documentElement.lang = getSettings().lang;

register('home', homeScreen);
register('settings', settingsScreen);
for (const id of ['emergency', 'cpr', 'training', 'video', 'install'] as const) {
  register(id, () => ({ el: h('main', { class: 'screen' }, h('p', {}, id)) }));
}

startRouter();
