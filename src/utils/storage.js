// localStorage can be full or blocked, so every read and write is guarded.
const PREFIX = 'fleetmind.';

export function readStorage(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(PREFIX + key)) ?? fallback;
  } catch {
    return fallback;
  }
}

export function writeStorage(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    // The app keeps working; this value just will not survive a refresh.
  }
}
