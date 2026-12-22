import { Moon, Sun } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useChatContext } from '../context/ChatContext.jsx';
import { BACKEND_URL, MOCK, USER_ID, USER_NAME } from '../services/config.js';

const ENDPOINTS = [
  ['Chat replies', MOCK.chat],
  ['Create conversation', MOCK.create],
  ['Conversation list', MOCK.list],
  ['Message history', MOCK.history],
  ['Delete conversation', MOCK.remove],
];

export default function UserProfile({ compact }) {
  const { theme, toggleTheme } = useChatContext();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    const closeOutside = (event) => {
      if (!containerRef.current.contains(event.target)) setIsOpen(false);
    };
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [isOpen]);

  return (
    <div ref={containerRef} className="relative">
      {isOpen && (
        <div className="absolute bottom-full left-0 z-10 mb-2 w-64 rounded-xl border border-line bg-panel p-4 text-sm shadow-xl">
          <p className="font-semibold">Data source</p>
          <p className="mt-0.5 truncate text-xs text-muted">{BACKEND_URL}</p>
          <dl className="mt-3 space-y-1.5">
            {ENDPOINTS.map(([label, isMock]) => (
              <div key={label} className="flex justify-between">
                <dt className="text-muted">{label}</dt>
                <dd>{isMock ? 'Mock' : 'Backend'}</dd>
              </div>
            ))}
          </dl>
          <button
            type="button"
            onClick={toggleTheme}
            className="mt-4 flex w-full items-center gap-2 rounded-lg bg-raised px-3 py-2"
          >
            {theme === 'dark' ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}
            {theme === 'dark' ? 'Use light theme' : 'Use dark theme'}
          </button>
        </div>
      )}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-label={`${USER_NAME}, profile and settings`}
        className={`flex items-center gap-3 rounded-lg p-2 text-left transition-colors hover:bg-raised ${compact ? '' : 'w-full'}`}
      >
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-raised text-sm font-semibold">
          {USER_NAME.charAt(0).toUpperCase()}
        </span>
        {!compact && (
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold">{USER_NAME}</span>
            <span className="block text-xs text-muted">User ID {USER_ID}</span>
          </span>
        )}
      </button>
    </div>
  );
}
