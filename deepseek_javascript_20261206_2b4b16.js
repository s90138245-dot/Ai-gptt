import { Router } from './js/ui/router.js';
import { Navbar } from './js/ui/navbar.js';
import { Theme } from './js/ui/theme.js';
import { Logger } from './js/utils/logger.js';

Logger.info('برنامه شروع شد');

const router = new Router(document.getElementById('view'));
const navbar = new Navbar(document.getElementById('navbar'), router);
const theme = new Theme();

router.register('weather', () => import('./js/weather/weather-ui.js').then(m => m.render()));
router.register('game', () => import('./js/game/game-ui.js').then(m => m.render()));
router.register('learning', () => import('./js/learning/learning-ui.js').then(m => m.render()));

router.navigate('weather');
Logger.info('برنامه آماده است');