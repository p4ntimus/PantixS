// public/firebase-messaging-sw.js
importScripts('https://www.gstatic.com/firebasejs/10.7.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.7.1/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: 'AIzaSyC-hBSCx7SICKQ7ntYFcJIwgR5zsewj8hg',
  authDomain: 'pantixs.firebaseapp.com',
  projectId: 'pantixs',
  storageBucket: 'pantixs.firebasestorage.app',
  messagingSenderId: '397472052167',
  appId: '1:397472052167:web:b769b80410f86711cd9fe2',
});

const messaging = firebase.messaging();

// Optional: Notification-Click Handling
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      const url = '/';
      for (const client of clientList) {
        if (client.url.includes(url) && 'focus' in client) {
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(url);
      }
    })
  );
});
