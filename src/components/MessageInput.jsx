import { ArrowUp, LoaderCircle } from 'lucide-react';
import { useLayoutEffect, useRef, useState } from 'react';
import { useChatContext } from '../context/ChatContext.jsx';

const MAX_HEIGHT = 200;

/** ChatWindow gives this a `key` per conversation, so each one keeps its own draft. */
export default function MessageInput({ disabled }) {
  const { activeKey, drafts, isMobile, loading, sendMessage } = useChatContext();
  const [text, setText] = useState(() => drafts.current[activeKey] ?? '');
  const textareaRef = useRef(null);

  useLayoutEffect(() => {
    const textarea = textareaRef.current;
    textarea.style.height = 'auto';
    textarea.style.height = `${Math.min(textarea.scrollHeight, MAX_HEIGHT)}px`;
  }, [text]);

  function updateText(value) {
    drafts.current[activeKey] = value;
    setText(value);
  }

  function submit(event) {
    event?.preventDefault();
    if (!disabled && sendMessage(text)) updateText('');
  }

  function handleKeyDown(event) {
    // isComposing is true while an input method (Hindi, Japanese...) is active.
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) submit(event);
  }

  return (
    <form onSubmit={submit} className="mx-auto w-full max-w-3xl px-4 pb-3">
      <div className="flex items-end gap-2 rounded-2xl border border-line bg-panel p-2 transition-colors focus-within:border-accent">
        <textarea
          ref={textareaRef}
          rows={1}
          value={text}
          autoFocus={!isMobile}
          disabled={disabled}
          onChange={(event) => updateText(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Message FleetMind AI"
          aria-label="Message"
          className="max-h-[200px] flex-1 resize-none bg-transparent px-2.5 py-2 leading-6 outline-none placeholder:text-muted disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={disabled || loading || !text.trim()}
          aria-label={loading ? 'Waiting for the reply' : 'Send message'}
          className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-ink transition-opacity disabled:bg-raised disabled:text-muted"
        >
          {loading ? (
            <LoaderCircle size={20} className="animate-spin" aria-hidden="true" />
          ) : (
            <ArrowUp size={20} aria-hidden="true" />
          )}
        </button>
      </div>
      <p className="mt-2 text-center text-xs text-muted">
        AI can make mistakes, so check important answers.
      </p>
    </form>
  );
}
