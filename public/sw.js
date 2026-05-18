const CACHE_NAME = 'pantixs-v1';

const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './start.html',
  './offline.html',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './wallpapers/wallpaper-butterfly.PNG',
  // CSS aus src/ (diese dürfen gecached werden)
  '/src/css/base.css',
  '/src/css/layout.css',
  '/src/css/header.css',
  '/src/css/chat.css',
  '/src/css/reactions.css',
  '/src/css/settings.css',
  '/src/css/themes.css'
];

// INSTALL
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS_TO_CACHE))
  );
});

// ACTIVATE
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
});

// FETCH
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  event.respondWith(
    caches.match(event.request).then((cached) => {
      const networkFetch = fetch(event.request)
        .then((response) => {
          // Nur echte Dateien cachen, keine Module
          if (
            response &&
            response.status === 200 &&
            response.type === 'basic' &&
            !event.request.url.includes('/modules/') &&
            !event.request.url.includes('/main.js')
          ) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(event.request, clone);
            });
          }
          return response;
        })
        .catch(() => cached || caches.match('./offline.html'));

      return cached || networkFetch;
    })
  );
});
