// ------------------------------------------------------
// Firebase Messaging Service Worker
// ------------------------------------------------------

importScripts("https://www.gstatic.com/firebasejs/10.7.1/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.7.1/firebase-messaging-compat.js");

// ------------------------------------------------------
// Firebase Config (GENAU dieselbe wie in push.js)
// ------------------------------------------------------
firebase.initializeApp({
  apiKey: "DEIN_API_KEY",
  authDomain: "DEIN_AUTH_DOMAIN",
  projectId: "DEIN_PROJECT_ID",
  messagingSenderId: "DEINE_SENDER_ID",
  appId: "DEINE_APP_ID"
});

// ------------------------------------------------------
// Messaging aktivieren
// ------------------------------------------------------
const messaging = firebase.messaging();

// ------------------------------------------------------
// Hintergrund-Push empfangen
// ------------------------------------------------------
messaging.onBackgroundMessage((payload) => {
  console.log("Background Push:", payload);

  const notificationTitle = payload.notification.title;
  const notificationOptions = {
    body: payload.notification.body,
    icon: "/icons/icon-192.png"
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});
