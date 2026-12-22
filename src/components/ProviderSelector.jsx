import { useChatContext } from '../context/ChatContext.jsx';
import { PROVIDERS } from '../utils/providers.js';

/** Changing the provider affects the next message only, never the conversation. */
export default function ProviderSelector() {
  const { selectedProvider, setSelectedProvider } = useChatContext();

  return (
    <fieldset className="flex rounded-lg bg-panel p-1">
      <legend className="sr-only">AI provider</legend>
      {PROVIDERS.map(({ id, label }) => (
        <label
          key={id}
          className="cursor-pointer rounded-md px-3 py-1.5 text-sm text-muted transition-colors hover:text-ink has-checked:bg-raised has-checked:font-semibold has-checked:text-ink has-focus-visible:outline-2 has-focus-visible:outline-accent"
        >
          <input
            type="radio"
            name="provider"
            value={id}
            checked={selectedProvider === id}
            onChange={() => setSelectedProvider(id)}
            className="sr-only"
          />
          {label}
        </label>
      ))}
    </fieldset>
  );
}
