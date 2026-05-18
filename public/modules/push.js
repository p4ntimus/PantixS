// public/modules/push.js
import { getMessaging, getToken, onMessage } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-messaging.js';
import { app, db } from './firebase.js';
import { doc, setDoc } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';

const VAPID_KEY = 'BJ170zNhzF2_VDc_TrvlZ3LltqwIGAtXy1ppqq-OdWwX82Dm6YvPiUXAAdHrh6dZdkgobrn3IvblPrBV_XC6ldY'; // aus Firebase Console

export async function initPush(username) {
  if (!('Notification' in window) || !('serviceWorker' in navigator)) {
    console.warn('Push nicht unterstützt');
    return;
  }

  const permission = await Notification.requestPermission();
  if (permission !== 'granted') {
    console.warn('Benachrichtigungen nicht erlaubt');
    return;
  }

  const registration = await navigator.serviceWorker.register('/firebase-messaging-sw.js');

  const messaging = getMessaging(app);

  const token = await getToken(messaging, {
    vapidKey: VAPID_KEY,
    serviceWorkerRegistration: registration,
  });

  if (!token) {
    console.warn('Kein Push-Token erhalten');
    return;
  }

  // Token in Firestore speichern (z.B. pro User)
  const userId = username || 'unknown';
  await setDoc(
    doc(db, 'pushTokens', userId),
    {
      token,
      updatedAt: new Date(),
    },
    { merge: true }
  );

  console.log('Push-Token gespeichert:', token);

  // Optional: In-App Notification, wenn App offen ist
  onMessage(messaging, (payload) => {
    console.log('Push empfangen (Foreground):', payload);
  });
}
