/**
 * All backend calls live in this file. UI components never call Axios directly.
 *
 * Each function checks its own switch in MOCK (set in .env). When a backend
 * endpoint is ready, set its switch to false; no component has to change.
 */
import axios from 'axios';
import { ApiError, messageTooLongError, toApiError } from './apiError.js';
import {
  API_BASE_URL,
  CHAT_TIMEOUT_MS,
  MAX_CHAT_URL_LENGTH,
  MOCK,
  MOCK_CONVERSATION_IDS,
  USER_ID,
} from './config.js';
import * as mockApi from './mockApi.js';

const http = axios.create({ baseURL: API_BASE_URL, timeout: 15000 });

// ---------------------------------------------------------------------------
// Conversations
// ---------------------------------------------------------------------------

// TODO(backend): POST /api/conversations may not exist yet.
// When it does, set VITE_MOCK_CREATE_CONVERSATION=false in .env.
export async function createConversation(title = 'New Chat') {
  if (MOCK.create) return mockApi.createConversation(title);

  try {
    const { data } = await http.post('/api/conversations', { userId: USER_ID, title });
    const conversation = normalizeConversation(data);
    if (!conversation.conversationId) {
      throw new ApiError('BAD_RESPONSE', 'Conversation not created', 'The backend did not return a conversationId.');
    }
    // Keeps the mock list/history in step while those endpoints are still mocked.
    if (MOCK.list || MOCK.history) mockApi.registerConversation(conversation);
    return conversation;
  } catch (error) {
    throw toApiError(error);
  }
}

// TODO(backend): GET /api/conversations may not exist yet.
// When it does, set VITE_MOCK_LIST_CONVERSATIONS=false in .env.
export async function getConversations() {
  if (MOCK.list) return mockApi.getConversations();

  try {
    const { data } = await http.get('/api/conversations', { params: { userId: USER_ID } });
    return data.map(normalizeConversation);
  } catch (error) {
    throw toApiError(error);
  }
}

// TODO(backend): GET /api/conversations/{id}/messages may not exist yet.
// When it does, set VITE_MOCK_HISTORY=false in .env.
export async function getMessages(conversationId) {
  if (MOCK.history) return mockApi.getMessages(conversationId, { strict: MOCK.create && MOCK.list });

  try {
    const { data } = await http.get(`/api/conversations/${encodeURIComponent(conversationId)}/messages`, {
      params: { userId: USER_ID },
    });
    return data.map((message) => ({ ...message, role: String(message.role).toUpperCase() }));
  } catch (error) {
    throw toApiError(error);
  }
}

// TODO(backend): DELETE /api/conversations/{id} may not exist yet.
// When it does, set VITE_MOCK_DELETE_CONVERSATION=false in .env.
export async function deleteConversation(conversationId) {
  if (!MOCK.remove) {
    try {
      await http.delete(`/api/conversations/${encodeURIComponent(conversationId)}`, {
        params: { userId: USER_ID },
      });
    } catch (error) {
      throw toApiError(error);
    }
  }
  mockApi.deleteConversation(conversationId);
}

// ---------------------------------------------------------------------------
// Chat: this endpoint already exists in the backend.
// ---------------------------------------------------------------------------

/** Sends one message and returns the AI answer as text. */
export async function sendMessage({ conversationId, message, provider }) {
  const answer = MOCK.chat
    ? await mockApi.sendMessage({ message, provider })
    : await postChat({ conversationId, message, provider });

  // The real backend saves messages in MySQL. While history is mocked, the mock
  // store needs its own copy so that switching and refreshing still work.
  if (MOCK.history || MOCK.list) mockApi.saveExchange({ conversationId, message, answer, provider });
  return answer;
}

async function postChat({ conversationId, message, provider }) {
  // URLSearchParams encodes characters such as [ ] that Tomcat rejects when raw.
  const params = new URLSearchParams({ conversationId, userId: USER_ID, message, provider });
  if (params.toString().length > MAX_CHAT_URL_LENGTH) throw messageTooLongError();

  try {
    // When the backend moves to JSON bodies, replace this line with:
    // http.post('/api/ai/chat', { conversationId, userId: USER_ID, message, provider }, { timeout: CHAT_TIMEOUT_MS })
    // and delete the length check above.
    const { data } = await http.post('/api/ai/chat', null, { params, timeout: CHAT_TIMEOUT_MS });
    return extractAnswer(data);
  } catch (error) {
    const apiError = toApiError(error, { provider });
    const isMockId = MOCK.create && !MOCK_CONVERSATION_IDS.includes(conversationId);
    if (isMockId && ['PROVIDER_ERROR', 'CONVERSATION_NOT_FOUND', 'BAD_REQUEST'].includes(apiError.type)) {
      throw new ApiError(
        apiError.type,
        'The backend could not answer',
        `This conversation ID came from mock mode, so MySQL may not have it. See "Using real chat today" in the README. If the ID is not the cause: ${apiError.message}`,
      );
    }
    throw apiError;
  }
}

/**
 * Reads the answer text from the backend's ChatResponse.
 * If your ChatResponse uses a different field name, add it to this list.
 */
function extractAnswer(data) {
  const candidates = [
    data,
    data?.answer,
    data?.response,
    data?.content,
    data?.message,
    data?.reply,
    data?.result?.output?.text, // Spring AI's own ChatResponse
  ];
  const answer = candidates.find((value) => typeof value === 'string' && value.trim());
  if (answer) return answer;

  throw new ApiError(
    'EMPTY_RESPONSE',
    'No answer in the response',
    'The backend replied without any answer text. If ChatResponse has a new field name, add it to extractAnswer in chatApi.js.',
  );
}

function normalizeConversation(data) {
  return {
    conversationId: data.conversationId ?? data.id,
    title: data.title || 'New Chat',
    updatedAt: data.updatedAt ?? data.createdAt ?? new Date().toISOString(),
  };
}
