const THEME_KEY = 'pantixs_theme';

export function initThemeSystem() {
  const savedTheme = localStorage.getItem(THEME_KEY) || 'theme-purple';

  document.body.classList.remove(
    'theme-purple',
    'theme-pink',
    'theme-blue',
    'theme-girly',
    'theme-dark-elegant'
  );

  document.body.classList.add(savedTheme);

  document.querySelectorAll('.theme-buttons button').forEach((btn) => {
    btn.addEventListener('click', () => {
      const theme = btn.getAttribute('data-theme');
      setTheme(theme);
    });
  });
}

export function setTheme(name) {
  document.body.classList.remove(
    'theme-purple',
    'theme-pink',
    'theme-blue',
    'theme-girly',
    'theme-dark-elegant'
  );

  document.body.classList.add(name);
  localStorage.setItem(THEME_KEY, name);
}
