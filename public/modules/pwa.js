export function initPwaInstall() {
  const installBtn = document.getElementById('installBtn');
  const statusText = document.getElementById('statusText');
  let deferredPrompt = null;

  if (!installBtn || !statusText || !('serviceWorker' in navigator)) return;

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    installBtn.classList.remove('hidden');
    statusText.textContent = 'App kann installiert werden';
  });

  installBtn.addEventListener('click', async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const choiceResult = await deferredPrompt.userChoice;
    if (choiceResult.outcome === 'accepted') {
      installBtn.classList.add('hidden');
      statusText.textContent = 'Installiert oder bald verfügbar';
    }
    deferredPrompt = null;
  });

  window.addEventListener('appinstalled', () => {
    installBtn.classList.add('hidden');
    statusText.textContent = 'App installiert';
  });
}

export async function registerServiceWorker() {
  if ('serviceWorker' in navigator) {
    try {
      const registration = await navigator.serviceWorker.register('./sw.js');
      console.log('Service Worker registriert:', registration.scope);
    } catch (error) {
      console.warn('Service Worker konnte nicht registriert werden:', error);
    }
  }
}
