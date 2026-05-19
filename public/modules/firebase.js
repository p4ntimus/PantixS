// Firebase Grundsetup
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-analytics.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { enableIndexedDbPersistence } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: 'AIzaSyC-hBSCx7SICKQ7ntYFcJIwgR5zsewj8hg',
  authDomain: 'pantixs.firebaseapp.com',
  projectId: 'pantixs',
  storageBucket: 'pantixs.firebasestorage.app',
  messagingSenderId: '397472052167',
  appId: '1:397472052167:web:b769b80410f86711cd9fe2',
};

// App initialisieren – WICHTIG: nur EINMAL!
export const app = initializeApp(firebaseConfig);

// Analytics (optional)
export const analytics = getAnalytics(app);

// Firestore initialisieren
export const db = getFirestore(app);


enableIndexedDbPersistence(db).catch((err) => {
  console.warn('Firestore persistence konnte nicht aktiviert werden:', err);
});

