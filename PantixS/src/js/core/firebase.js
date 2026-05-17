// src/js/core/firebase.js
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js';
import {
  getFirestore,
  collection,
  addDoc,
  serverTimestamp,
  onSnapshot,
  query,
  orderBy,
  updateDoc,
  doc,
  setDoc,
  enableIndexedDbPersistence,
} from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';

const firebaseConfig = {
  apiKey: 'AIzaSyC-hBSCx7SICKQ7ntYFcJIwgR5zsewj8hg',
  authDomain: 'pantixs.firebaseapp.com',
  projectId: 'pantixs',
  storageBucket: 'pantixs.firebasestorage.app',
  messagingSenderId: '397472052167',
  appId: '1:397472052167:web:b769b80410f86711cd9fe2',
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

enableIndexedDbPersistence(db).catch((err) => {
  console.warn('Firestore persistence konnte nicht aktiviert werden:', err);
});

const messagesRef = collection(db, 'messages');

export {
  db,
  messagesRef,
  addDoc,
  serverTimestamp,
  onSnapshot,
  query,
  orderBy,
  doc,
  setDoc,
  updateDoc,
};
