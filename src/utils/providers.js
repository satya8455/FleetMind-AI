// `id` is sent to the backend and must match its provider names.
export const PROVIDERS = [
  { id: 'OLLAMA', label: 'Ollama' },
  { id: 'GEMINI', label: 'Gemini' },
];

export const DEFAULT_PROVIDER = 'OLLAMA';

export const getProviderLabel = (id) => PROVIDERS.find((provider) => provider.id === id)?.label ?? id;
