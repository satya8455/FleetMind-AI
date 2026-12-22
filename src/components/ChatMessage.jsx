import { AlertTriangle, RotateCcw, Trash2 } from 'lucide-react';
import { memo } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { formatFullDate, formatMessageTime } from '../utils/formatDate.js';
import { getProviderLabel } from '../utils/providers.js';
import CodeBlock from './CodeBlock.jsx';
import CopyButton from './CopyButton.jsx';

// react-markdown does not render raw HTML, so AI output cannot inject scripts.
const markdownComponents = {
  pre({ node }) {
    const codeNode = node.children[0];
    const code = codeNode?.children?.map((child) => child.value ?? '').join('') ?? '';
    const languageClass = codeNode?.properties?.className?.find((name) => String(name).startsWith('language-'));
    return <CodeBlock code={code.replace(/\n$/, '')} language={languageClass?.slice('language-'.length)} />;
  },
  a({ node: _node, ...props }) {
    return <a {...props} target="_blank" rel="noopener noreferrer" />;
  },
  table({ node: _node, ...props }) {
    return (
      <div className="overflow-x-auto">
        <table {...props} className="w-full text-sm" />
      </div>
    );
  },
};

function MessageTime({ value }) {
  return (
    <time dateTime={value} title={formatFullDate(value)}>
      {formatMessageTime(value)}
    </time>
  );
}

function ChatMessage({ message, disabled, onRetry, onDiscard }) {
  const { role, content, createdAt, provider, status, error } = message;

  if (role === 'USER') {
    return (
      <article data-role="user" aria-label="Your message" className="flex scroll-mt-4 flex-col items-end gap-1.5">
        <div className="max-w-[85%] rounded-2xl rounded-br-md bg-user px-4 py-2.5 leading-7 break-words whitespace-pre-wrap">
          {content}
        </div>

        {status === 'failed' ? (
          <div role="alert" className="max-w-[85%] rounded-xl bg-danger-bg px-4 py-3 text-sm">
            <p className="flex items-center gap-2 font-semibold text-danger">
              <AlertTriangle size={16} aria-hidden="true" />
              {error?.title}
            </p>
            <p className="mt-1 leading-relaxed">{error?.message}</p>
            <div className="mt-2 -ml-2 flex gap-1">
              <button type="button" className="small-button text-ink" disabled={disabled} onClick={() => onRetry(message)}>
                <RotateCcw size={14} aria-hidden="true" /> Retry
              </button>
              <CopyButton text={content} label="Copy message" />
              <button type="button" className="small-button" disabled={disabled} onClick={() => onDiscard(message.id)}>
                <Trash2 size={14} aria-hidden="true" /> Remove
              </button>
            </div>
          </div>
        ) : (
          <p className="px-1 text-xs text-muted">
            <MessageTime value={createdAt} />
          </p>
        )}
      </article>
    );
  }

  return (
    <article aria-label="Assistant message" className="flex flex-col items-start gap-1.5">
      <div className="w-full rounded-2xl rounded-bl-md bg-panel px-4 py-4 sm:px-5">
        <div className="markdown">
          <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
            {content}
          </ReactMarkdown>
        </div>
      </div>
      <div className="flex items-center gap-3 px-1 text-xs text-muted">
        <CopyButton text={content} label="Copy response" className="small-button -ml-1" />
        {provider && <span>{getProviderLabel(provider)}</span>}
        <MessageTime value={createdAt} />
      </div>
    </article>
  );
}

export default memo(ChatMessage);
