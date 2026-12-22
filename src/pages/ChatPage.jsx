import ChatWindow from '../components/ChatWindow.jsx';
import Sidebar from '../components/Sidebar.jsx';

export default function ChatPage() {
  return (
    <div className="flex h-dvh overflow-hidden">
      <Sidebar />
      <ChatWindow />
    </div>
  );
}
