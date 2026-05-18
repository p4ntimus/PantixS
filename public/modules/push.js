// ------------------------------------------------------
// Firebase Messaging Setup
// ------------------------------------------------------
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getMessaging, getToken, onMessage } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-messaging.js";
import { savePushToken } from "./chat.js"; // Token in Firestore speichern

// ------------------------------------------------------
// Deine Firebase Config
// ------------------------------------------------------
const firebaseConfig = {
  apiKey: "DEIN_API_KEY",
  authDomain: "DEIN_AUTH_DOMAIN",
  projectId: "DEIN_PROJECT_ID",
  messagingSenderId: "DEINE_SENDER_ID",
  appId: "DEINE_APP_ID"
};

// ------------------------------------------------------
// Firebase initialisieren
// ------------------------------------------------------
const app = initializeApp(firebaseConfig);
const messaging = getMessaging(app);

// ------------------------------------------------------
// Push initialisieren
// ------------------------------------------------------
export async function initPush(username) {
  if (!username) {
    console.warn("Kein Username → Push wird nicht gestartet");
    return;
  }

  if (!("Notification" in window)) {
    console.warn("Browser unterstützt keine Notifications");
    return;
  }

  if (!("serviceWorker" in navigator)) {
    console.warn("Browser unterstützt keine Service Worker");
    return;
  }

  // ------------------------------------------------------
  // Service Worker registrieren
  // ------------------------------------------------------
  let registration;
  try {
    registration = await navigator.serviceWorker.register("/firebase-messaging-sw.js");
  } catch (err) {
    console.error("Service Worker konnte nicht registriert werden:", err);
    return;
  }

  // ------------------------------------------------------
  // Benutzer um Erlaubnis fragen
  // ------------------------------------------------------
  const permission = await Notification.requestPermission();
  if (permission !== "granted") {
    console.warn("Benachrichtigungen nicht erlaubt");
    return;
  }

  // ------------------------------------------------------
  // Token holen
  // ------------------------------------------------------
  try {
    const token = await getToken(messaging, {
      vapidKey: "DEIN_VAPID_KEY",
      serviceWorkerRegistration: registration
    });

    if (token) {
      console.log("Push-Token erhalten:", token);
      savePushToken(username, token);
    } else {
      console.warn("Kein Token erhalten");
    }
  } catch (err) {
    console.error("Fehler beim Token holen:", err);
  }

  // ------------------------------------------------------
  // Push empfangen, wenn App offen ist
  // ------------------------------------------------------
  onMessage(messaging, (payload) => {
    console.log("Push empfangen:", payload);

    new Notification(payload.notification.title, {
      body: payload.notification.body,
      icon: "/icons/icon-192.png"
    });
  });
}
