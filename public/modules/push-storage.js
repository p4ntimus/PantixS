// push-storage.js – speichert Push-Tokens pro Benutzer

import { db } from "./firebase.js";
import { doc, setDoc, serverTimestamp } 
  from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

export async function savePushToken(username, token) {
  await setDoc(doc(db, "pushTokens", username), {
    token: token,
    updatedAt: serverTimestamp()
  });
}
