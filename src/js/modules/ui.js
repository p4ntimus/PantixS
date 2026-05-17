// src/js/modules/ui.js

export function initVHFix() {
  function updateVH() {
    document.documentElement.style.setProperty('--vh', `${window.innerHeight * 0.01}px`);
  }
  updateVH();
  window.addEventListener('resize', updateVH);
}

export function initKeyboardFix() {
  const inputArea = document.getElementById('inputArea');
  if (!inputArea) return;

  window.addEventListener('focusin', () => {
    inputArea.classList.add('keyboard-open');
  });
  window.addEventListener('focusout', () => {
    inputArea.classList.remove('keyboard-open');
  });
}

export function initOnlineDotAnimation() {
  setInterval(() => {
    const dot = document.querySelector('.online-dot');
    if (!dot) return;
    dot.style.opacity = dot.style.opacity === '1' ? '0.4' : '1';
  }, 1200);
}

export function initAutoResizeTextarea() {
  const messageInput = document.getElementById('messageInput');
  if (!messageInput) return;

  messageInput.addEventListener('input', () => {
    messageInput.style.height = 'auto';
    messageInput.style.height = messageInput.scrollHeight + 'px';
  });
}

export function initNetworkStatus() {
  const statusText = document.getElementById('statusText');
  if (!statusText) return;

  function refreshStatus() {
    if (navigator.onLine) {
      statusText.innerHTML = '<span class="online-dot"></span> Online';
      const dot = statusText.querySelector('.online-dot');
      if (dot) {
        dot.style.background = '#4ade80';
        dot.style.boxShadow = '0 0 6px #4ade80';
      }
    } else {
      statusText.innerHTML = '<span class="online-dot"></span> Offline';
      const dot = statusText.querySelector('.online-dot');
      if (dot) {
        dot.style.background = '#f87171';
        dot.style.boxShadow = '0 0 6px #f87171';
      }
    }
  }

  window.addEventListener('online', refreshStatus);
  window.addEventListener('offline', refreshStatus);
  refreshStatus();
}

export function initMessagesPadding() {
  const messages = document.getElementById('messages');
  const inputArea = document.getElementById('inputArea');
  if (!messages || !inputArea) return;

  function updatePadding() {
    const h = inputArea.offsetHeight || 80;
    // add a small extra gap so bubbles aren't flush to the input
    messages.style.paddingBottom = `${20 + h}px`;
    messages.style.bottom = `${h}px`;
  }

  // initial
  updatePadding();

  // update on window resize and when input area size changes
  window.addEventListener('resize', updatePadding);

  // observe size changes to the input area (keyboard opens, textarea grows)
  const ro = new ResizeObserver(updatePadding);
  ro.observe(inputArea);

  // also recalc when the textarea input changes height
  const textarea = document.getElementById('messageInput');
  if (textarea) textarea.addEventListener('input', updatePadding);
}
