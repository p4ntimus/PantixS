const WALLPAPER_KEY = 'pantixs_wallpaper';

const isWallpaperValue = (value) => {
  if (!value || typeof value !== 'string') return false;
  const normalized = value.trim();
  if (normalized === '') return false;
  if (normalized.startsWith('url(') || normalized.includes('gradient(')) return true;
  return /\.(png|jpg|jpeg|webp|gif)$/i.test(normalized);
};

const resolveWallpaperValue = (value) => {
  if (!value || typeof value !== 'string') return 'none';
  const normalized = value.trim();
  if (normalized === '') return 'none';
  if (normalized.startsWith('url(') || normalized.includes('gradient(')) return normalized;
  return `url(${normalized})`;
};

export function initWallpaper() {
  setTimeout(() => {
    const messagesEl = document.getElementById('messages');
    if (!messagesEl) {
      console.warn('Messages element nicht gefunden');
      return;
    }

    const saved = localStorage.getItem(WALLPAPER_KEY);
    if (isWallpaperValue(saved)) {
      messagesEl.style.backgroundImage = resolveWallpaperValue(saved);
      messagesEl.style.backgroundColor = 'transparent';
      console.log('Gespeichertes Wallpaper geladen:', saved);
    } else if (saved) {
      console.log('Ungültiges Wallpaper aus localStorage gelöscht:', saved);
      localStorage.removeItem(WALLPAPER_KEY);
    }

    const wallpaperButtons = document.querySelectorAll('[data-wallpaper]');
    console.log(`Found ${wallpaperButtons.length} wallpaper buttons`);

    wallpaperButtons.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const url = btn.getAttribute('data-wallpaper');

        if (isWallpaperValue(url)) {
          messagesEl.style.backgroundImage = resolveWallpaperValue(url);
          messagesEl.style.backgroundColor = 'transparent';
          console.log('Wallpaper gesetzt:', url);
        } else {
          messagesEl.style.backgroundImage = 'none';
          messagesEl.style.backgroundColor = '';
          console.log('Wallpaper entfernt');
        }

        localStorage.setItem(WALLPAPER_KEY, url);
      });
    });
  }, 100);
}
