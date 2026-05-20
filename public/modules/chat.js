// /modules/chat.js
import { db, app } from "./firebase.js";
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

import { 
  getMessaging, 
  getToken, 
  onMessage 
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-messaging.js";

import { attachReactionPopup } from './reactions.js';

function getUsername() {
  return localStorage.getItem("pantixs_username");
}

// ⭐ Push Messaging initialisieren
const messaging = getMessaging(app);

// ⭐ Token holen
getToken(messaging, {
  vapidKey: "BJ170zNhzF2_VDc_TrvlZ3LltqwIGAtXy1ppqq-OdWwX82Dm6YvPiUXAAdHrh6dZdkgobrn3IvblPrBV_XC6ldY"
}).then((token) => {
  if (token) {
    console.log("Push Token:", token);
  } else {
    console.log("Kein Token erhalten");
  }
});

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
    '#f39c12',
    '#e74c3c',
    '#9b59b6',
    '#3498db',
    '#1abc9c',
    '#e67e22',
    '#16a085',
    '#8e44ad',
  ];
  const hash = Array.from(username || '?').reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return palette[hash % palette.length];
}

/* ---------------------------------------------------
   Chat Initialisieren
--------------------------------------------------- */
const messagesRef = collection(db, "messages");
export function initChat() {
  const messagesDiv = document.getElementById('messages');
  const messageInput = document.getElementById('messageInput');
  const sendBtn = document.getElementById('sendBtn');
  
  // Basic DOM sanity checks
  if (!messagesDiv || !messageInput || !sendBtn) {
    console.warn(
      'Chat: fehlende DOM-Elemente (messages/messageInput/sendBtn). Chat nicht initialisiert.'
    );
    return;
  }

  const PENDING_MESSAGES_KEY = 'pantixs_pending_messages';

  const getPendingMessages = () => {
    try {
      const saved = localStorage.getItem(PENDING_MESSAGES_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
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
      indicator.textContent = `${queue.length} ausstehende Nachricht${
        queue.length === 1 ? '' : 'en'
      }`;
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
      } catch (error) {
        console.warn('Pending-Nachricht konnte nicht gesendet werden:', error);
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

    messagesDiv.scrollTo({
      top: messagesDiv.scrollHeight,
      behavior: 'smooth',
    });
  };

  window.addEventListener('online', () => {
    flushPendingMessages();
  });

  updatePendingIndicator();
  flushPendingMessages();

  /* ---------------------------------------------------
     Typing Indicator Firestore Referenz
  --------------------------------------------------- */
  const typingRef = doc(db, 'typing', 'status');

  /* ---------------------------------------------------
     Nachricht senden
  --------------------------------------------------- */
  sendBtn.onclick = async () => {
    const username = getUsername();
    const text = messageInput.value.trim();
    if (!text || !username) return;

    const messagePayload = {
      text,
      user: username,
      createdAt: serverTimestamp(),
      reactions: {},
    };

    const sendMessage = async () => {
      try {
        await addDoc(messagesRef, messagePayload);
        return true;
      } catch (error) {
        console.warn('Nachricht konnte nicht an Firestore gesendet werden:', error);
        return false;
      }
    };

    const wasOnline = navigator.onLine;
    const sent = wasOnline ? await sendMessage() : false;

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
    const username = getUsername();
    messagesDiv.innerHTML = '';

    snapshot.forEach((docSnap) => {
      const data = docSnap.data();
      const id = docSnap.id;

      /* Nachricht Container */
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

      /* Bubble */
      const bubble = document.createElement('div');
      bubble.className = 'bubble';
      bubble.textContent = data.text;

      msg.appendChild(info);
      msg.appendChild(bubble);

      /* Reaction Overlay */
      if (data.reactions && Object.keys(data.reactions).length > 0) {
        const stack = document.createElement('div');
        stack.className = 'reaction-stack';

        Object.entries(data.reactions).forEach(([emoji, users]) => {
          if (!users || users.length === 0) return;

          const chip = document.createElement('div');
          chip.className = 'reaction-bubble';
          chip.title = users.join(', ');

          const emojiSpan = document.createElement('span');
          emojiSpan.textContent = emoji;

          chip.appendChild(emojiSpan);

          if (users.length > 1) {
            const countSpan = document.createElement('span');
            countSpan.textContent = users.length;
            chip.appendChild(countSpan);
          }

          stack.appendChild(chip);
        });
        // Append the reaction stack to the message container (msg)
        // so it can sit outside the bubble and not overlap message text.
        msg.appendChild(stack);

        // small timeout to allow DOM to layout, then check for overflow
        setTimeout(() => {
          try {
            const rect = stack.getBoundingClientRect();
            const vw = window.innerWidth;
            const margin = 8; // minimal margin to viewport edge

            // If stack flows past right edge, nudge it left
            if (rect.right > vw - margin) {
              const overflow = rect.right - (vw - margin);
              if (msg.classList.contains('me')) {
                const curRight = parseFloat(getComputedStyle(stack).right) || 12;
                stack.style.right = `${curRight + overflow}px`;
              } else {
                const curLeft = parseFloat(getComputedStyle(stack).left) || 12;
                stack.style.left = `${Math.max(6, curLeft - overflow)}px`;
              }
            }

            // If stack flows past left edge, nudge it right
            if (rect.left < margin) {
              const deficit = margin - rect.left;
              if (msg.classList.contains('me')) {
                const curRight = parseFloat(getComputedStyle(stack).right) || 12;
                stack.style.right = `${curRight + deficit}px`;
              } else {
                const curLeft = parseFloat(getComputedStyle(stack).left) || 12;
                stack.style.left = `${curLeft + deficit}px`;
              }
            }

            // add visible class to animate in
            stack.classList.add('visible');
          } catch (e) {
            // if anything fails, quietly ignore — not critical
            console.debug('Reaction stack positioning error', e);
            stack.classList.add('visible');
          }
        }, 20);
      }

      const trigger = document.createElement('span');
      trigger.className = 'reaction-trigger';
      trigger.textContent = '👍';
      bubble.appendChild(trigger);

      /* Reaction Popup */
      attachReactionPopup(msg, id, data.reactions || {}, username);

      messagesDiv.appendChild(msg);
    });

    /* Smooth Scroll */
    messagesDiv.scrollTo({
      top: messagesDiv.scrollHeight,
      behavior: 'smooth',
    });
  });

  /* ---------------------------------------------------
     Typing Indicator senden
  --------------------------------------------------- */
  let typingTimeout;

  messageInput.addEventListener('input', () => {
    const username = getUsername();
    try {
      setDoc(typingRef, { user: username, isTyping: true });
    } catch (error) {
      console.warn('Typing Indicator offline konnte nicht gesendet werden:', error);
    }

    clearTimeout(typingTimeout);
    typingTimeout = setTimeout(() => {
      try {
        setDoc(typingRef, { user: username, isTyping: false });
      } catch (error) {
        console.warn('Typing Indicator offline konnte nicht gesendet werden:', error);
      }
    }, 1200);
  });

  /* ---------------------------------------------------
     Typing Indicator empfangen
  --------------------------------------------------- */
  onSnapshot(typingRef, (snap) => {
    const data = snap.data();
    const username = getUsername();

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

  messagesDiv.scrollTo({
    top: messagesDiv.scrollHeight,
    behavior: 'smooth',
  });
}

function hideTypingIndicator() {
  const el = document.getElementById('typingIndicator');
  if (el) el.remove();
}

// Push-Token speichern
export async function savePushToken(username, token) {
  if (!username || !token) return;

  await setDoc(doc(db, "pushTokens", username), {
    token: token,
    updatedAt: Date.now()
  }, { merge: true });
}
