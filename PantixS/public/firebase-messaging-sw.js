/* firebase-messaging-sw.js – wird später mit FCM gefüllt */
self.addEventListener("push", (event) => {
  const data = event.data?.json() || {};
  const title = data.title || "PantixS";
  const options = {
    body: data.body || "Neue Nachricht",
    icon: "/icons/icon-192.png",
    badge: "/icons/icon-192.png"
  };
  event.waitUntil(self.registration.showNotification(title, options));
});
