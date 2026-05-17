// src/js/modules/settings.js

export function initSettingsMenu() {
  const settingsIcon = document.querySelector('.settings-icon');
  const settingsMenu = document.getElementById('settings-menu');

  if (!settingsIcon || !settingsMenu) return;

  // Menü öffnen/schließen
  settingsIcon.addEventListener('click', () => {
    settingsMenu.classList.toggle('settings-hidden');
  });

  // Menü schließen, wenn man außerhalb klickt
  document.addEventListener('click', (e) => {
    if (!settingsMenu.contains(e.target) && !settingsIcon.contains(e.target)) {
      settingsMenu.classList.add('settings-hidden');
    }
  });

  // Auto‑Close bei Button‑Klicks (Theme, Wallpaper, etc.)
  settingsMenu.querySelectorAll('button').forEach((btn) => {
    btn.addEventListener('click', () => {
      settingsMenu.classList.add('settings-hidden');
    });
  });
}
