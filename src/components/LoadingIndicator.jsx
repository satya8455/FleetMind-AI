import { useEffect, useState } from 'react';

const SLOW_AFTER_MS = 12000;

export default function LoadingIndicator({ providerLabel }) {
  const [isSlow, setIsSlow] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsSlow(true), SLOW_AFTER_MS);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div role="status" className="flex w-fit items-center gap-3 rounded-2xl rounded-bl-md bg-panel px-5 py-4 text-sm text-muted">
      <span className="flex gap-1.5" aria-hidden="true">
        {[0, 1, 2].map((index) => (
          <span
            key={index}
            className="size-2 rounded-full bg-accent"
            style={{ animation: `pulse-dot 1.2s ${index * 0.18}s infinite` }}
          />
        ))}
      </span>
      {isSlow
        ? `${providerLabel} is still working. The first reply can take longer while the model loads.`
        : `${providerLabel} is writing a reply`}
    </div>
  );
}
