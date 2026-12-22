import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useMatch, useNavigate } from 'react-router-dom';
import * as chatApi from '../services/chatApi.js';
import { DEFAULT_PROVIDER, PROVIDERS } from '../utils/providers.js';
import { readStorage, writeStorage } from '../utils/storage.js';
import { loadUnsent, mergeUnsent, saveUnsent } from '../utils/unsentMessages.js';

// Messages are stored per conversation. A chat with no backend ID yet uses this key.
const NEW_CHAT = 'new';
const NO_MESSAGES = [];

let localMessageCount = 0;
// For React keys only. Conversation IDs always come from the backend.
const localMessageId = () => `local-${Date.now()}-${++localMessageCount}`;

function titleFrom(message) {
  const text = message.replace(/\s+/g, ' ').trim();
  return text.length > 48 ? `${text.slice(0, 47).trimEnd()}…` : text || 'New Chat';
}

/** All chat state and actions. Components read it through useChatContext(). */
export function useChat() {
  const navigate = useNavigate();

  // The URL (/c/:conversationId) holds the active ID, so a refresh keeps it.
  const activeConversationId = useMatch('/c/:conversationId')?.params.conversationId ?? null;
  const activeKey = activeConversationId ?? NEW_CHAT;

  const [conversations, setConversations] = useState([]);
  const [conversationsStatus, setConversationsStatus] = useState('loading'); // loading | ready | error
  const [messagesByKey, setMessagesByKey] = useState(() => ({ [NEW_CHAT]: loadUnsent(NEW_CHAT) }));
  const [historyErrors, setHistoryErrors] = useState({});
  const [sendingKeys, setSendingKeys] = useState([]);
  const [error, setError] = useState(null);
  const [selectedProvider, setSelectedProvider] = useState(() => {
    const saved = readStorage('provider', DEFAULT_PROVIDER);
    return PROVIDERS.some((provider) => provider.id === saved) ? saved : DEFAULT_PROVIDER;
  });

  // Refs are updated at once, unlike state, so they can block double submits.
  const locks = useRef(new Set());
  const requestedHistory = useRef(new Set());
  const activeKeyRef = useRef(activeKey);
  const newChatVisit = useRef(0);
  const drafts = useRef({});

  useLayoutEffect(() => {
    activeKeyRef.current = activeKey;
  }, [activeKey]);

  useEffect(() => writeStorage('provider', selectedProvider), [selectedProvider]);

  useEffect(() => {
    for (const [key, messages] of Object.entries(messagesByKey)) saveUnsent(key, messages);
  }, [messagesByKey]);

  // --- Loading -------------------------------------------------------------

  const loadConversations = useCallback(async () => {
    setConversationsStatus('loading');
    try {
      const loaded = await chatApi.getConversations();
      // Keep anything created while the list was loading.
      setConversations((current) => {
        const loadedIds = new Set(loaded.map((item) => item.conversationId));
        return [...loaded, ...current.filter((item) => !loadedIds.has(item.conversationId))];
      });
      setConversationsStatus('ready');
    } catch {
      setConversationsStatus('error');
    }
  }, []);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  const loadHistory = useCallback(async (conversationId) => {
    if (requestedHistory.current.has(conversationId)) return;
    requestedHistory.current.add(conversationId);
    setHistoryErrors((current) => ({ ...current, [conversationId]: null }));
    try {
      const history = await chatApi.getMessages(conversationId);
      const messages = mergeUnsent(history, loadUnsent(conversationId));
      setMessagesByKey((current) => ({ ...current, [conversationId]: messages }));
    } catch (loadError) {
      requestedHistory.current.delete(conversationId);
      setHistoryErrors((current) => ({ ...current, [conversationId]: loadError }));
    }
  }, []);

  useEffect(() => {
    if (activeConversationId) loadHistory(activeConversationId);
  }, [activeConversationId, loadHistory]);

  // --- Navigation ----------------------------------------------------------

  const startNewChat = useCallback(() => {
    newChatVisit.current += 1;
    navigate('/');
  }, [navigate]);

  const selectConversation = useCallback(
    (conversationId) => navigate(`/c/${encodeURIComponent(conversationId)}`),
    [navigate],
  );

  // --- Sending -------------------------------------------------------------

  const updateMessages = useCallback((key, update) => {
    setMessagesByKey((current) => ({ ...current, [key]: update(current[key] ?? []) }));
  }, []);

  const lock = useCallback((key) => {
    locks.current.add(key);
    setSendingKeys([...locks.current]);
  }, []);

  const unlock = useCallback((key) => {
    locks.current.delete(key);
    setSendingKeys([...locks.current]);
  }, []);

  /** Creates the conversation in the backend and moves the new chat into it. */
  const createFromNewChat = useCallback(
    async (firstMessage) => {
      const visit = newChatVisit.current;
      const conversation = await chatApi.createConversation(titleFrom(firstMessage));
      const id = conversation.conversationId;

      requestedHistory.current.add(id); // It is new, so there is no history to load.
      drafts.current[id] = drafts.current[NEW_CHAT];
      delete drafts.current[NEW_CHAT];
      setConversations((current) => [conversation, ...current]);
      setMessagesByKey((current) => ({ ...current, [id]: current[NEW_CHAT], [NEW_CHAT]: [] }));

      // Do not pull the user back if they opened something else meanwhile.
      const isStillHere = activeKeyRef.current === NEW_CHAT && newChatVisit.current === visit;
      if (isStillHere) navigate(`/c/${encodeURIComponent(id)}`, { replace: true });
      return id;
    },
    [navigate],
  );

  const deliver = useCallback(
    async (startKey, message) => {
      let key = startKey;
      const provider = selectedProvider;
      lock(key);
      // Adds the message, or moves a retried one to the end.
      updateMessages(key, (current) => [
        ...current.filter((item) => item.id !== message.id),
        { ...message, provider },
      ]);

      try {
        if (key === NEW_CHAT) {
          key = await createFromNewChat(message.content);
          lock(key);
          unlock(NEW_CHAT);
        }
        const answer = await chatApi.sendMessage({ conversationId: key, message: message.content, provider });
        const now = new Date().toISOString();
        updateMessages(key, (current) => [
          ...current.map((item) => (item.id === message.id ? { ...item, status: undefined } : item)),
          { id: localMessageId(), role: 'ASSISTANT', content: answer, createdAt: now, provider },
        ]);
        setConversations((current) =>
          current.map((item) => (item.conversationId === key ? { ...item, updatedAt: now } : item)),
        );
      } catch (sendError) {
        const details = { type: sendError.type, title: sendError.title ?? 'Message not sent', message: sendError.message };
        updateMessages(key, (current) =>
          current.map((item) => (item.id === message.id ? { ...item, status: 'failed', error: details } : item)),
        );
      } finally {
        unlock(key);
      }
    },
    [createFromNewChat, lock, selectedProvider, unlock, updateMessages],
  );

  /** Returns false when nothing was sent, so the input can keep its text. */
  const sendMessage = useCallback(
    (text) => {
      const content = text.trim();
      if (!content || locks.current.has(activeKey)) return false;
      deliver(activeKey, {
        id: localMessageId(),
        role: 'USER',
        content,
        createdAt: new Date().toISOString(),
        status: 'sending',
      });
      return true;
    },
    [activeKey, deliver],
  );

  const retryMessage = useCallback(
    (message) => {
      if (locks.current.has(activeKey)) return;
      deliver(activeKey, { ...message, status: 'sending', error: undefined, createdAt: new Date().toISOString() });
    },
    [activeKey, deliver],
  );

  const discardMessage = useCallback(
    (messageId) => updateMessages(activeKey, (current) => current.filter((item) => item.id !== messageId)),
    [activeKey, updateMessages],
  );

  // --- Deleting ------------------------------------------------------------

  const deleteConversation = useCallback(
    async (conversationId) => {
      try {
        await chatApi.deleteConversation(conversationId);
        saveUnsent(conversationId, []);
        requestedHistory.current.delete(conversationId);
        setConversations((current) => current.filter((item) => item.conversationId !== conversationId));
        setMessagesByKey(({ [conversationId]: _removed, ...rest }) => rest);
        if (activeKeyRef.current === conversationId) navigate('/', { replace: true });
      } catch (deleteError) {
        setError({ title: 'Conversation not deleted', message: `${deleteError.title}. ${deleteError.message}` });
      }
    },
    [navigate],
  );

  const historyError = activeConversationId ? historyErrors[activeConversationId] : null;

  return {
    activeConversationId,
    activeKey,
    conversations,
    conversationsStatus,
    messages: messagesByKey[activeKey] ?? NO_MESSAGES,
    historyLoading: !messagesByKey[activeKey] && !historyError,
    historyError,
    loading: sendingKeys.includes(activeKey),
    sendingKeys,
    error,
    clearError: useCallback(() => setError(null), []),
    selectedProvider,
    setSelectedProvider,
    drafts,
    loadConversations,
    loadHistory,
    startNewChat,
    selectConversation,
    sendMessage,
    retryMessage,
    discardMessage,
    deleteConversation,
  };
}
