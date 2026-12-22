import { ArrowDown, Menu, Moon, Sun, X } from 'lucide-react';
import { useLayoutEffect, useRef, useState } from 'react';
import { useChatContext } from '../context/ChatContext.jsx';
import { MOCK } from '../services/config.js';
import { getProviderLabel } from '../utils/providers.js';
import ChatMessage from './ChatMessage.jsx';
import LoadingIndicator from './LoadingIndicator.jsx';
import MessageInput from './MessageInput.jsx';
import ProviderSelector from './ProviderSelector.jsx';
import WelcomeScreen from './WelcomeScreen.jsx';

export default function ChatWindow() {
  const chat = useChatContext();
  const { activeConversationId, activeKey, conversations, messages, loading, historyLoading, historyError } = chat;
  const title = conversations.find((item) => item.conversationId === activeConversationId)?.title;

  return (
    <main className="flex min-w-0 flex-1 flex-col">
      <header className="flex h-16 shrink-0 items-center gap-2 px-3 sm:px-4">
        {chat.isMobile && (
          <button type="button" className="icon-button" onClick={chat.toggleSidebar} aria-label="Open sidebar">
            <Menu size={20} aria-hidden="true" />
          </button>
        )}
        <h2 className="min-w-0 flex-1 truncate px-1 font-semibold">{title ?? ''}</h2>
        {MOCK.chat && (
          <span className="hidden rounded-md bg-raised px-2 py-1 text-xs sm:inline" title="No AI model is called">
            Demo replies
          </span>
        )}
        <ProviderSelector />
        <button
          type="button"
          className="icon-button"
          onClick={chat.toggleTheme}
          aria-label={chat.theme === 'dark' ? 'Use light theme' : 'Use dark theme'}
        >
          {chat.theme === 'dark' ? <Sun size={19} aria-hidden="true" /> : <Moon size={19} aria-hidden="true" />}
        </button>
      </header>

      {chat.error && (
        <div role="alert" className="mx-4 flex items-start gap-3 rounded-xl bg-danger-bg px-4 py-3 text-sm">
          <p className="flex-1 leading-relaxed">
            <strong className="block text-danger">{chat.error.title}</strong>
            {chat.error.message}
          </p>
          <button type="button" className="icon-button size-7" onClick={chat.clearError} aria-label="Dismiss error">
            <X size={16} aria-hidden="true" />
          </button>
        </div>
      )}

      {historyError ? (
        <HistoryError error={historyError} />
      ) : historyLoading ? (
        <div role="status" className="mx-auto w-full max-w-3xl flex-1 animate-pulse space-y-6 px-4 py-6">
          <span className="sr-only">Loading messages</span>
          <div className="ml-auto h-12 w-1/2 rounded-2xl bg-panel" />
          <div className="h-40 rounded-2xl bg-panel" />
        </div>
      ) : (
        <MessageList key={activeKey} messages={messages} loading={loading} />
      )}

      <MessageInput key={`input-${activeKey}`} disabled={historyLoading || Boolean(historyError)} />
    </main>
  );
}

function MessageList({ messages, loading }) {
  const { retryMessage, discardMessage, sendMessage } = useChatContext();
  const scrollRef = useRef(null);
  const [isAtBottom, setIsAtBottom] = useState(true);
  const lastMessage = messages.at(-1);
  // The provider this message was sent to, even if the selector has changed since.
  const pendingProvider = messages.findLast((message) => message.status === 'sending')?.provider;
  const previousLastId = useRef(null);

  function scrollToBottom(behavior = 'auto') {
    scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior });
  }

  useLayoutEffect(() => {
    const isFirstRender = previousLastId.current === null;
    const isNewAnswer = !isFirstRender && lastMessage?.role === 'ASSISTANT' && lastMessage.id !== previousLastId.current;
    previousLastId.current = lastMessage?.id ?? '';

    if (isNewAnswer) {
      // Show the start of the answer, so long replies are read from the top.
      const questions = scrollRef.current.querySelectorAll('[data-role="user"]');
      questions[questions.length - 1]?.scrollIntoView({ block: 'start' });
    } else if (messages.length) {
      scrollToBottom();
    }
  }, [lastMessage?.id, lastMessage?.role, lastMessage?.status, loading, messages.length]);

  function handleScroll() {
    const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;
    setIsAtBottom(scrollHeight - scrollTop - clientHeight < 80);
  }

  return (
    <div className="relative min-h-0 flex-1">
      <div ref={scrollRef} onScroll={handleScroll} className="h-full overflow-y-auto">
        <div className="mx-auto h-full max-w-3xl px-4">
          {messages.length === 0 && !loading ? (
            <WelcomeScreen onSelectPrompt={sendMessage} />
          ) : (
            <div className="space-y-6 py-6" aria-live="polite">
              {messages.map((message) => (
                <ChatMessage
                  key={message.id}
                  message={message}
                  disabled={loading}
                  onRetry={retryMessage}
                  onDiscard={discardMessage}
                />
              ))}
              {loading && <LoadingIndicator providerLabel={getProviderLabel(pendingProvider)} />}
            </div>
          )}
        </div>
      </div>
      {!isAtBottom && (
        <button
          type="button"
          onClick={() => scrollToBottom('smooth')}
          aria-label="Scroll to the latest message"
          className="absolute bottom-3 left-1/2 flex size-9 -translate-x-1/2 items-center justify-center rounded-full border border-line bg-raised"
        >
          <ArrowDown size={18} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

function HistoryError({ error }) {
  const { activeConversationId, loadHistory, startNewChat } = useChatContext();
  const canRetry = error.type !== 'CONVERSATION_NOT_FOUND';

  return (
    <div role="alert" className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-start justify-center px-4">
      <h1 className="text-2xl font-semibold">{error.title}</h1>
      <p className="mt-2 text-muted">{error.message}</p>
      <div className="mt-5 flex gap-2">
        {canRetry && (
          <button
            type="button"
            className="rounded-lg bg-accent px-4 py-2 font-semibold text-accent-ink"
            onClick={() => loadHistory(activeConversationId)}
          >
            Retry
          </button>
        )}
        <button type="button" className="rounded-lg bg-raised px-4 py-2 font-semibold" onClick={startNewChat}>
          New chat
        </button>
      </div>
    </div>
  );
}
