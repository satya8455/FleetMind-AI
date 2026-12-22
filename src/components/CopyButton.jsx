import { Check, Copy } from 'lucide-react';
import { useEffect, useState } from 'react';
import { copyText } from '../utils/copyText.js';

export default function CopyButton({ text, label, className = 'small-button' }) {
  const [status, setStatus] = useState('idle'); // idle | copied | failed

  useEffect(() => {
    if (status === 'idle') return;
    const timer = setTimeout(() => setStatus('idle'), 2000);
    return () => clearTimeout(timer);
  }, [status]);

  const Icon = status === 'copied' ? Check : Copy;
  const buttonText = { idle: label, copied: 'Copied', failed: 'Copy failed' }[status];

  return (
    <button
      type="button"
      className={className}
      onClick={async () => setStatus((await copyText(text)) ? 'copied' : 'failed')}
    >
      <Icon size={14} aria-hidden="true" />
      <span aria-live="polite">{buttonText}</span>
    </button>
  );
}
