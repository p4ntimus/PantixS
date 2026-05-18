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
import { initPwaInstall } from './modules/pwa.js';

// ------------------------------------------------------
// Username laden (WICHTIG: einmal, nicht mehrfach)
// ------------------------------------------------------
const username = getUsername();

// ------------------------------------------------------
// UI / Layout / Animationen
// ------------------------------------------------------
initVHFix();
initKeyboardFix();
initOnlineDotAnimation();
initAutoResizeTextarea();
initMessagesPadding();

// ------------------------------------------------------
// Themes / Wallpaper / Settings
// ------------------------------------------------------
initThemeSystem();
initWallpaper();
initSettingsMenu();

// ------------------------------------------------------
// Netzwerkstatus + PWA Install
// ------------------------------------------------------
initNetworkStatus();
initPwaInstall();

// ------------------------------------------------------
// Chat starten (RICHTIG: username, NICHT getUsername)
// ------------------------------------------------------
initChat(username);

// ------------------------------------------------------
// Push NACH ALLEM ANDEREN starten
// ------------------------------------------------------
initPush(username);
