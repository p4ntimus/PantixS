// src/js/modules/username.js
const STORAGE_KEY = 'pantixs_username';

const createGuestUsername = () => {
  const id = Math.floor(Math.random() * 9000) + 1000;
  return `Gast${id}`;
};

export function getUsername() {
  let username = localStorage.getItem(STORAGE_KEY);
  if (!username) {
    username = createGuestUsername();
    localStorage.setItem(STORAGE_KEY, username);
  }
  return username;
}
