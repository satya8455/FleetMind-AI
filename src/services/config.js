// Every environment setting is read here, so no other file touches import.meta.env.
const env = import.meta.env;
const isOn = (value) => value === 'true';

const backendUrl = env.VITE_API_BASE_URL || 'http://localhost:8081';
const useProxy = env.DEV && isOn(env.VITE_USE_DEV_PROXY);

export const API_BASE_URL = useProxy ? '' : backendUrl;
export const BACKEND_URL = backendUrl;

export const USER_ID = Number(env.VITE_USER_ID) || 1;
export const USER_NAME = env.VITE_USER_NAME || 'Local user';
export const CHAT_TIMEOUT_MS = Number(env.VITE_CHAT_TIMEOUT_MS) || 180000;

// Tomcat rejects request headers above 8 KB, and the message travels in the URL.
export const MAX_CHAT_URL_LENGTH = 7000;

export const MOCK = {
  create: isOn(env.VITE_MOCK_CREATE_CONVERSATION),
  list: isOn(env.VITE_MOCK_LIST_CONVERSATIONS),
  history: isOn(env.VITE_MOCK_HISTORY),
  remove: isOn(env.VITE_MOCK_DELETE_CONVERSATION),
  chat: isOn(env.VITE_MOCK_CHAT),
};

export const MOCK_CONVERSATION_IDS = (env.VITE_MOCK_CONVERSATION_IDS || '')
  .split(',')
  .map((id) => id.trim())
  .filter(Boolean);
