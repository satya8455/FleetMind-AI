import { Navigate, Route, Routes } from 'react-router-dom';
import { ChatProvider } from './context/ChatContext.jsx';
import ChatPage from './pages/ChatPage.jsx';

export default function App() {
  return (
    <ChatProvider>
      <Routes>
        <Route path="/" element={<ChatPage />} />
        <Route path="/c/:conversationId" element={<ChatPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </ChatProvider>
  );
}
