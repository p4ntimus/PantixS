const CACHE_NAME = 'pantixs-shell-v1';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './start.html',
  './offline.html',
  './manifest.json',
  '../src/css/base.css',
  '../src/css/layout.css',
  '../src/css/header.css',
  '../src/css/chat.css',
  '../src/css/reactions.css',
  '../src/css/settings.css',
  '../src/css/themes.css',
  '../src/js/main.js',
  '../src/js/modules/ui.js',
  '../src/js/modules/theme.js',
  '../src/js/modules/settings.js',
  '../src/js/modules/username.js',
  '../src/js/modules/chat.js',
  '../src/js/modules/wallpaper.js',
  '../src/js/modules/reactions.js',
  '../src/js/modules/pwa.js',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS_TO_CACHE))
  );
});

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

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  event.respondWith(
    caches.match(event.request).then((cached) => {
      const networkFetch = fetch(event.request)
        .then((response) => {
          if (!response || response.status !== 200 || response.type !== 'basic') {
            return response;
          }
          const responseClone = response.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseClone);
          });
          return response;
        })
.catch(() => cached || caches.match('./offline.html'));

      return cached || networkFetch;
    })
  );
});
