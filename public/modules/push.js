// push.js – FINAL

import { app } from "./firebase.js";
import { 
  getMessaging, 
  getToken, 
  onMessage 
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-messaging.js";
import { savePushToken } from "./push-storage.js";

// Messaging Service Worker registrieren
navigator.serviceWorker.register('/firebase-messaging-sw.js')
  .then(() => console.log("Messaging SW registriert"))
  .catch(err => console.error("SW Fehler:", err));

// Messaging initialisieren
const messaging = getMessaging(app);

// Token anfordern
export async function requestPushPermission(username) {
  try {
    const token = await getToken(messaging, {
      vapidKey: "BJ170zNhzF2_VDc_TrvlZ3LltqwIGAtXy1ppqq-OdWwX82Dm6YvPiUXAAdHrh6dZdkgobrn3IvblPrBV_XC6ldY"
    });

    if (token) {
      console.log("Push-Token:", token);
      await savePushToken(username, token);
    } else {
      console.warn("Kein Token erhalten.");
    }
  } catch (err) {
    console.error("Fehler beim Token holen:", err);
  }
}

// Push-Nachrichten empfangen
onMessage(messaging, (payload) => {
  console.log("Push empfangen:", payload);
});

export function initPush(username) {
  requestPushPermission(username);
}
