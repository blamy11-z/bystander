import './styles.css';
import { getSettings } from './settings';
import { h } from './ui/dom';
import { register, startRouter } from './ui/router';
import { homeScreen } from './ui/screens/home';

document.documentElement.lang = getSettings().lang;

register('home', homeScreen);
for (const id of ['emergency', 'cpr', 'training', 'settings', 'video', 'install'] as const) {
  register(id, () => ({ el: h('main', { class: 'screen' }, h('p', {}, id)) }));
}

startRouter();
