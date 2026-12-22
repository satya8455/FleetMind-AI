import { createContext, useContext } from 'react';
import { useChat } from '../hooks/useChat.js';
import { useUiSettings } from '../hooks/useUiSettings.js';

const ChatContext = createContext(null);

/** Shares chat state and UI settings with every component. */
export function ChatProvider({ children }) {
  const chat = useChat();
  const ui = useUiSettings();
  return <ChatContext.Provider value={{ ...chat, ...ui }}>{children}</ChatContext.Provider>;
}

export function useChatContext() {
  const context = useContext(ChatContext);
  if (!context) throw new Error('useChatContext must be used inside <ChatProvider>.');
  return context;
}
