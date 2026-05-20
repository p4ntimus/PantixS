// /modules/chat.js
import { db } from "./firebase.js";
import { 
  doc, 
  setDoc, 
  addDoc, 
  updateDoc, 
  collection, 
  serverTimestamp, 
  onSnapshot, 
  query, 
  orderBy 
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

import { attachReactionPopup } from "./reactions.js";

/* ---------------------------------------------------
   Format Zeit
--------------------------------------------------- */
function formatDateTime(timestamp) {
  if (!timestamp) return '';
  const date = timestamp.toDate ? timestamp.toDate() : timestamp;
  const datePart = date.toLocaleDateString('de-DE');
  const timePart = date.toLocaleTimeString('de-DE', {
    hour: '2-digit',
    minute: '2-digit',
  });
  return `${datePart} • ${timePart}`;
}

function getAvatarColor(username) {
  const palette = [
    '#f39c12','#e74c3c','#9b59b6','#3498db',
    '#1abc9c','#e67e22','#16a085','#8e44ad',
  ];
  const hash = Array.from(username || '?')
    .reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return palette[hash % palette.length];
}

/* ---------------------------------------------------
   Chat Initialisieren
--------------------------------------------------- */
const messagesRef = collection(db, "messages");

export function initChat(username) {
  const messagesDiv = document.getElementById('messages');
  const messageInput = document.getElementById('messageInput');
  const sendBtn = document.getElementById('sendBtn');

  if (!messagesDiv || !messageInput || !sendBtn) return;

  const PENDING_MESSAGES_KEY = 'pantixs_pending_messages';

  const getPendingMessages = () => {
    try {
      const saved = localStorage.getItem(PENDING_MESSAGES_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  };

  const setPendingMessages = (items) => {
    localStorage.setItem(PENDING_MESSAGES_KEY, JSON.stringify(items));
  };

  const queuePendingMessage = (message) => {
    const queue = getPendingMessages();
    queue.push(message);
    setPendingMessages(queue);
    updatePendingIndicator();
  };

  const updatePendingIndicator = () => {
    const indicator = document.getElementById('pendingIndicator');
    if (!indicator) return;

    const queue = getPendingMessages();
    if (queue.length > 0) {
      indicator.textContent = `${queue.length} ausstehende Nachricht${queue.length === 1 ? '' : 'en'}`;
      indicator.classList.add('active');
    } else {
      indicator.textContent = 'Keine ausstehenden Nachrichten';
      indicator.classList.remove('active');
    }
  };

  const flushPendingMessages = async () => {
    updatePendingIndicator();
    const queue = getPendingMessages();
    if (queue.length === 0) return;
    if (!navigator.onLine) return;

    const remaining = [];
    for (const message of queue) {
      try {
        await addDoc(messagesRef, message);
      } catch {
        remaining.push(message);
      }
    }
    setPendingMessages(remaining);
  };

  const renderLocalMessage = (text, username) => {
    const msg = document.createElement('div');
    msg.className = 'message me pending';

    const info = document.createElement('div');
    info.className = 'message-info';

    const avatar = document.createElement('span');
    avatar.className = 'message-avatar';
    avatar.textContent = username.charAt(0).toUpperCase();
    avatar.style.backgroundColor = getAvatarColor(username);

    const nameSpan = document.createElement('span');
    nameSpan.className = 'sender-name';
    nameSpan.textContent = username;

    const dateSpan = document.createElement('span');
    dateSpan.className = 'message-date';
    dateSpan.textContent = formatDateTime(new Date());

    info.appendChild(avatar);
    info.appendChild(nameSpan);
    info.appendChild(dateSpan);

    const bubble = document.createElement('div');
    bubble.className = 'bubble';
    bubble.textContent = text;

    msg.appendChild(info);
    msg.appendChild(bubble);
    messagesDiv.appendChild(msg);

    messagesDiv.scrollTo({ top: messagesDiv.scrollHeight, behavior: 'smooth' });
  };

  window.addEventListener('online', flushPendingMessages);
  updatePendingIndicator();
  flushPendingMessages();

  /* ---------------------------------------------------
     Nachricht senden
  --------------------------------------------------- */
  sendBtn.onclick = async () => {
    const text = messageInput.value.trim();
    if (!text || !username) return;

    const messagePayload = {
      text,
      user: username,
      createdAt: serverTimestamp(),
      reactions: {},
    };

    const wasOnline = navigator.onLine;
    const sent = wasOnline
      ? await addDoc(messagesRef, messagePayload).then(() => true).catch(() => false)
      : false;

    if (!sent) {
      queuePendingMessage(messagePayload);
      renderLocalMessage(text, username);
    }

    messageInput.value = '';
    messageInput.style.height = '46px';
  };

  /* ---------------------------------------------------
     Live Nachrichten laden
  --------------------------------------------------- */
  const q = query(messagesRef, orderBy('createdAt'));

  onSnapshot(q, (snapshot) => {
    messagesDiv.innerHTML = '';

    snapshot.forEach((docSnap) => {
      const data = docSnap.data();
      const id = docSnap.id;

      const msg = document.createElement('div');
      msg.className = data.user === username ? 'message me own' : 'message other';

      const info = document.createElement('div');
      info.className = 'message-info';

      const avatar = document.createElement('span');
      avatar.className = 'message-avatar';
      avatar.textContent = data.user ? data.user.charAt(0).toUpperCase() : '?';
      avatar.style.backgroundColor = getAvatarColor(data.user || '?');

      const nameSpan = document.createElement('span');
      nameSpan.className = 'sender-name';
      nameSpan.textContent = data.user;

      const dateSpan = document.createElement('span');
      dateSpan.className = 'message-date';
      dateSpan.textContent = formatDateTime(data.createdAt);

      info.appendChild(avatar);
      info.appendChild(nameSpan);
      info.appendChild(dateSpan);

      const bubble = document.createElement('div');
      bubble.className = 'bubble';
      bubble.textContent = data.text;

      msg.appendChild(info);
      msg.appendChild(bubble);

      const trigger = document.createElement('span');
      trigger.className = 'reaction-trigger';
      trigger.textContent = '👍';
      bubble.appendChild(trigger);

      attachReactionPopup(msg, id, data.reactions || {}, username);

      messagesDiv.appendChild(msg);
    });

    messagesDiv.scrollTo({ top: messagesDiv.scrollHeight, behavior: 'smooth' });
  });

  /* ---------------------------------------------------
     Typing Indicator senden
  --------------------------------------------------- */
  const typingRef = doc(db, 'typing', 'status');
  let typingTimeout;

  messageInput.addEventListener('input', () => {
    try {
      setDoc(typingRef, { user: username, isTyping: true });
    } catch {}

    clearTimeout(typingTimeout);
    typingTimeout = setTimeout(() => {
      try {
        setDoc(typingRef, { user: username, isTyping: false });
      } catch {}
    }, 1200);
  });

  /* ---------------------------------------------------
     Typing Indicator empfangen
  --------------------------------------------------- */
  onSnapshot(typingRef, (snap) => {
    const data = snap.data();

    if (data && data.user !== username && data.isTyping) {
      showTypingIndicator();
    } else {
      hideTypingIndicator();
    }
  });
}

/* ---------------------------------------------------
   Typing Indicator DOM
--------------------------------------------------- */
function showTypingIndicator() {
  let existing = document.getElementById('typingIndicator');
  if (existing) return;

  const indicator = document.createElement('div');
  indicator.id = 'typingIndicator';
  indicator.className = 'typing-indicator';

  indicator.innerHTML = `
    <div class="typing-dot"></div>
    <div class="typing-dot"></div>
    <div class="typing-dot"></div>
  `;

  const messagesDiv = document.getElementById('messages');
  messagesDiv.appendChild(indicator);

  messagesDiv.scrollTo({ top: messagesDiv.scrollHeight, behavior: 'smooth' });
}

function hideTypingIndicator() {
  const el = document.getElementById('typingIndicator');
  if (el) el.remove();
}

/* ---------------------------------------------------
   Push-Token speichern
--------------------------------------------------- */
export async function savePushToken(username, token) {
  if (!username || !token) return;

  await setDoc(doc(db, "pushTokens", username), {
    token,
    updatedAt: Date.now()
  }, { merge: true });
}
