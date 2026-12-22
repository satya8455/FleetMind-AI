import { PanelLeftClose, PanelLeftOpen, Search, SquarePen, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useChatContext } from '../context/ChatContext.jsx';
import { groupByDate } from '../utils/formatDate.js';
import ConfirmDialog from './ConfirmDialog.jsx';
import Logo from './Logo.jsx';
import UserProfile from './UserProfile.jsx';

export default function Sidebar() {
  const chat = useChatContext();
  const { isMobile, sidebarOpen, toggleSidebar, closeDrawer } = chat;
  const [searchText, setSearchText] = useState('');
  const [conversationToDelete, setConversationToDelete] = useState(null);
  const [focusSearch, setFocusSearch] = useState(false);
  const searchRef = useRef(null);

  const groups = useMemo(() => {
    const query = searchText.trim().toLowerCase();
    return groupByDate(chat.conversations.filter((item) => item.title.toLowerCase().includes(query)));
  }, [chat.conversations, searchText]);

  useEffect(() => {
    if (!isMobile || !sidebarOpen) return;
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') closeDrawer();
    };
    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [isMobile, sidebarOpen, closeDrawer]);

  useEffect(() => {
    if (!focusSearch || !sidebarOpen) return;
    searchRef.current?.focus();
    setFocusSearch(false);
  }, [focusSearch, sidebarOpen]);

  function handleNewChat() {
    chat.startNewChat();
    closeDrawer();
  }

  function handleSelect(conversationId) {
    chat.selectConversation(conversationId);
    closeDrawer();
  }

  // Collapsed desktop sidebar: a narrow strip of icons.
  if (!isMobile && !sidebarOpen) {
    return (
      <aside aria-label="Sidebar" className="flex w-16 shrink-0 flex-col items-center gap-2 bg-sidebar py-4">
        <Logo short className="mb-3 text-xl" />
        <button type="button" className="icon-button" onClick={toggleSidebar} aria-label="Expand sidebar" title="Expand sidebar">
          <PanelLeftOpen size={19} aria-hidden="true" />
        </button>
        <button type="button" className="icon-button" onClick={handleNewChat} aria-label="New chat" title="New chat">
          <SquarePen size={19} aria-hidden="true" />
        </button>
        <button
          type="button"
          className="icon-button"
          aria-label="Search conversations"
          title="Search conversations"
          onClick={() => {
            setFocusSearch(true);
            toggleSidebar();
          }}
        >
          <Search size={19} aria-hidden="true" />
        </button>
        <div className="mt-auto">
          <UserProfile compact />
        </div>
      </aside>
    );
  }

  return (
    <>
      {isMobile && sidebarOpen && <div className="fixed inset-0 z-20 bg-black/60" onClick={closeDrawer} aria-hidden="true" />}

      <aside
        aria-label="Sidebar"
        inert={isMobile && !sidebarOpen}
        className={`flex w-72 shrink-0 flex-col bg-sidebar ${
          isMobile
            ? `fixed inset-y-0 left-0 z-30 transition-transform duration-200 ${sidebarOpen ? '' : '-translate-x-full'}`
            : ''
        }`}
      >
        <div className="flex h-16 shrink-0 items-center justify-between pr-3 pl-5">
          <Logo className="text-xl" />
          <button type="button" className="icon-button" onClick={toggleSidebar} aria-label="Collapse sidebar">
            <PanelLeftClose size={19} aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-2 px-3">
          <button
            type="button"
            onClick={handleNewChat}
            className="flex w-full items-center gap-2.5 rounded-lg bg-accent px-3 py-2.5 font-semibold text-accent-ink transition-opacity hover:opacity-90"
          >
            <SquarePen size={18} aria-hidden="true" /> New chat
          </button>
          <label className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-muted focus-within:bg-panel hover:bg-panel">
            <Search size={18} aria-hidden="true" />
            <input
              ref={searchRef}
              type="search"
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
              placeholder="Search conversations"
              aria-label="Search conversations"
              className="min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-muted"
            />
          </label>
        </div>

        <nav aria-label="Conversations" className="mt-3 min-h-0 flex-1 overflow-y-auto px-3 pb-4">
          {chat.conversationsStatus === 'error' && (
            <div className="px-3 py-2 text-sm">
              <p>Conversations could not be loaded.</p>
              <button type="button" className="mt-1 font-semibold underline underline-offset-4" onClick={chat.loadConversations}>
                Retry
              </button>
            </div>
          )}
          {chat.conversationsStatus !== 'error' && groups.length === 0 && (
            <p className="px-3 py-2 text-sm text-muted">
              {chat.conversationsStatus === 'loading'
                ? 'Loading conversations'
                : searchText.trim()
                  ? `No titles match “${searchText.trim()}”.`
                  : 'Your conversations will appear here.'}
            </p>
          )}
          {groups.map((group) => (
            <section key={group.label} className="mt-3 first:mt-0">
              <h3 className="px-3 py-1.5 text-xs text-muted">{group.label}</h3>
              <ul className="space-y-0.5">
                {group.items.map((conversation) => (
                  <ConversationItem
                    key={conversation.conversationId}
                    conversation={conversation}
                    isActive={conversation.conversationId === chat.activeConversationId}
                    isSending={chat.sendingKeys.includes(conversation.conversationId)}
                    onSelect={handleSelect}
                    onDelete={setConversationToDelete}
                  />
                ))}
              </ul>
            </section>
          ))}
        </nav>

        <div className="border-t border-line p-2">
          <UserProfile />
        </div>
      </aside>

      {conversationToDelete && (
        <ConfirmDialog
          title="Delete conversation?"
          message={`“${conversationToDelete.title}” and its messages will be removed. This cannot be undone.`}
          confirmLabel="Delete"
          onCancel={() => setConversationToDelete(null)}
          onConfirm={() => {
            chat.deleteConversation(conversationToDelete.conversationId);
            setConversationToDelete(null);
          }}
        />
      )}
    </>
  );
}

function ConversationItem({ conversation, isActive, isSending, onSelect, onDelete }) {
  return (
    <li className={`group flex items-center rounded-lg transition-colors ${isActive ? 'bg-raised' : 'hover:bg-panel'}`}>
      <button
        type="button"
        onClick={() => onSelect(conversation.conversationId)}
        aria-current={isActive ? 'page' : undefined}
        title={conversation.title}
        className={`min-w-0 flex-1 truncate rounded-lg px-3 py-2 text-left text-sm ${isActive ? 'font-semibold' : ''}`}
      >
        {conversation.title}
      </button>
      {isSending ? (
        <span
          role="img"
          aria-label="Waiting for a reply"
          className="mx-3 size-2 rounded-full bg-accent"
          style={{ animation: 'pulse-dot 1.2s infinite' }}
        />
      ) : (
        <button
          type="button"
          onClick={() => onDelete(conversation)}
          aria-label={`Delete ${conversation.title}`}
          className="icon-button size-8 hover:text-danger md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100"
        >
          <Trash2 size={15} aria-hidden="true" />
        </button>
      )}
    </li>
  );
}
