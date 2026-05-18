import {
  initVHFix,
  initKeyboardFix,
  initOnlineDotAnimation,
  initAutoResizeTextarea,
  initMessagesPadding,
  initNetworkStatus,
} from './modules/ui.js';
import { initThemeSystem } from './modules/theme.js';
import { initSettingsMenu } from './modules/settings.js';
import { getUsername } from './modules/username.js';
import { initChat } from './modules/chat.js';
import { initPush } from './modules/push.js';
import { initWallpaper } from './modules/wallpaper.js';
import { initPwaInstall, registerServiceWorker } from './modules/pwa.js';

const username = getUsername();

initVHFix();
initKeyboardFix();
initOnlineDotAnimation();
initAutoResizeTextarea();
initMessagesPadding();

initThemeSystem();
initWallpaper();
initSettingsMenu();

initNetworkStatus();
initPwaInstall();
// registerServiceWorker();

initChat(getUsername);

// Push nach allem anderen initialisieren
initPush(username);
