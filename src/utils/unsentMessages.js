/**
 * Messages that have no answer yet are kept in localStorage, so a failure or a
 * refresh never loses what the user typed.
 */
import { readStorage, writeStorage } from './storage.js';

const KEY = 'unsent';

export function saveUnsent(key, messages) {
  const all = readStorage(KEY, {});
  const unsent = messages.filter((message) => message.status);
  if (unsent.length) all[key] = unsent;
  else if (all[key]) delete all[key];
  else return;
  writeStorage(KEY, all);
}

/** A message that was still sending when the page closed comes back as failed. */
export function loadUnsent(key) {
  return (readStorage(KEY, {})[key] ?? []).map((message) =>
    message.status === 'failed'
      ? message
      : {
          ...message,
          status: 'failed',
          error: { title: 'Interrupted', message: 'The page was closed before the reply arrived.' },
        },
  );
}

/**
 * Adds unsent messages to the history from the backend. The backend may already
 * have stored the same user message, with or without an answer.
 */
export function mergeUnsent(history, unsent) {
  let merged = [...history];
  for (const message of unsent) {
    const index = merged.findLastIndex(
      (item) =>
        item.role === 'USER' &&
        item.content === message.content &&
        new Date(item.createdAt) >= new Date(message.createdAt) - 5000,
    );
    const wasAnswered = index >= 0 && merged[index + 1]?.role === 'ASSISTANT';
    if (wasAnswered) continue;
    if (index >= 0) merged = merged.filter((_, i) => i !== index);
    merged.push(message);
  }
  return merged;
}
