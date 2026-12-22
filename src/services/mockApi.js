/**
 * Stand-in for the endpoints that the backend does not have yet.
 * It plays the server's role: it creates IDs and stores data in localStorage.
 * Once every VITE_MOCK_* switch is false, this file can be deleted.
 */
import { readStorage, writeStorage } from '../utils/storage.js';
import { notFoundError } from './apiError.js';
import { MOCK_CONVERSATION_IDS } from './config.js';
import { getMockReply } from './mockReplies.js';

const KEY = 'mockServer';
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Shape: { [conversationId]: { conversationId, title, updatedAt, messages: [] } }
const readAll = () => readStorage(KEY, {});
const saveAll = (store) => writeStorage(KEY, store);

function createServerId(store) {
  const existingId = MOCK_CONVERSATION_IDS.find((id) => !store[id]);
  if (existingId) return existingId;

  // UUID v4
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = [...bytes].map((byte) => byte.toString(16).padStart(2, '0')).join('');
  return hex.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5');
}

const summary = ({ conversationId, title, updatedAt }) => ({ conversationId, title, updatedAt });

export async function createConversation(title) {
  await wait(200);
  const store = readAll();
  const conversation = { conversationId: createServerId(store), title, updatedAt: new Date().toISOString() };
  registerConversation(conversation);
  return conversation;
}

export function registerConversation(conversation) {
  const store = readAll();
  store[conversation.conversationId] ??= { ...conversation, messages: [] };
  saveAll(store);
}

export async function getConversations() {
  await wait(200);
  return Object.values(readAll()).map(summary);
}

export async function getMessages(conversationId, { strict }) {
  await wait(250);
  const conversation = readAll()[conversationId];
  if (conversation) return conversation.messages;
  if (strict) throw notFoundError();
  return [];
}

export function deleteConversation(conversationId) {
  const store = readAll();
  delete store[conversationId];
  saveAll(store);
}

export async function sendMessage({ message, provider }) {
  await wait(1100);
  return getMockReply(message, provider);
}

export function saveExchange({ conversationId, message, answer, provider }) {
  const store = readAll();
  const now = new Date().toISOString();
  const conversation = (store[conversationId] ??= { conversationId, title: message.slice(0, 40), messages: [] });
  const nextId = conversation.messages.length + 1;
  conversation.messages.push(
    { id: nextId, role: 'USER', content: message, createdAt: now },
    { id: nextId + 1, role: 'ASSISTANT', content: answer, createdAt: now, provider },
  );
  conversation.updatedAt = now;
  saveAll(store);
}
