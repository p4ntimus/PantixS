const CACHE_NAME = 'pantixs-v1';

// Messaging SW niemals cachen
const IGNORE_CACHE = [
  '/firebase-messaging-sw.js'
];

const ASSETS_TO_CACHE = [
  './index.html',
  './start.html',
  './offline.html',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './wallpapers/wallpaper-butterfly.png',

  './css/base.css',
  './css/layout.css',
  './css/header.css',
  './css/chat.css',
  './css/reactions.css',
  './css/settings.css',
  './css/themes.css'
];

// INSTALL
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS_TO_CACHE))
  );
  self.skipWaiting();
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
  self.clients.claim();
});

// FETCH
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  // Messaging Worker niemals cachen
  if (IGNORE_CACHE.includes(url.pathname)) {
    return event.respondWith(fetch(event.request));
  }

  if (event.request.method !== 'GET') return;

  event.respondWith(
    caches.match(event.request).then((cached) => {
      const networkFetch = fetch(event.request)
        .then((response) => {
          if (
            response &&
            response.status === 200 &&
            response.type === 'basic'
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
