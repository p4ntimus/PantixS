// src/js/modules/reactions.js
import { doc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const REACTIONS = ['👍', '❤️', '😂', '😮', '😢', '😡', '🔥', '😍', '🤯', '👀', '👏'];

export async function toggleReaction(messageId, emoji, currentReactions, username) {
  const reactions = { ...currentReactions };
  if (!reactions[emoji]) reactions[emoji] = [];

  const index = reactions[emoji].indexOf(username);
  if (index === -1) {
    reactions[emoji].push(username);
  } else {
    reactions[emoji].splice(index, 1);
    if (reactions[emoji].length === 0) delete reactions[emoji];
  }

  const messageRef = doc(db, 'messages', messageId);
  await updateDoc(messageRef, { reactions });
}

export function attachReactionPopup(msgElement, messageId, currentReactions, username) {
  let pressTimer;

  msgElement.addEventListener('touchstart', () => {
    pressTimer = setTimeout(() => {
      showReactionPopup(msgElement, messageId, currentReactions, username);
    }, 400);
  });

  msgElement.addEventListener('touchend', () => clearTimeout(pressTimer));
  msgElement.addEventListener('touchmove', () => clearTimeout(pressTimer));

  msgElement.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    showReactionPopup(msgElement, messageId, currentReactions, username);
  });

  // also open popup when user clicks the small trigger button
  const trigger = msgElement.querySelector('.reaction-trigger');
  if (trigger) {
    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      showReactionPopup(msgElement, messageId, currentReactions, username);
    });
  }
}

function showReactionPopup(msgElement, messageId, currentReactions, username) {
  // close any open popup anywhere for a cleaner UX
  document.querySelectorAll('.reaction-popup').forEach((p) => p.remove());

  const existing = msgElement.querySelector('.reaction-popup');
  if (existing) existing.remove();

  const popup = document.createElement('div');
  popup.className = 'reaction-popup';

  REACTIONS.forEach((r) => {
    const span = document.createElement('span');
    span.textContent = r;
    span.onclick = () => toggleReaction(messageId, r, currentReactions, username);
    popup.appendChild(span);
  });

  msgElement.appendChild(popup);
  setTimeout(() => popup.classList.add('show'), 10);

  // position popup based on message side (me vs other)
  // override default centering when needed
  if (msgElement.classList.contains('me') || msgElement.classList.contains('own')) {
    popup.style.left = 'auto';
    popup.style.right = '8px';
    popup.style.transform = 'none';
  } else {
    popup.style.left = '8px';
    popup.style.right = 'auto';
    popup.style.transform = 'none';
  }

  document.addEventListener(
    'click',
    (e) => {
      if (!popup.contains(e.target)) popup.remove();
    },
    { once: true }
  );
}
