import Logo from './Logo.jsx';

const SUGGESTED_PROMPTS = [
  'Explain Java 21 features.',
  'Teach me Spring Boot.',
  'Explain Spring AI.',
  'Help me understand RAG.',
];

export default function WelcomeScreen({ onSelectPrompt }) {
  return (
    <section className="flex min-h-full flex-col justify-center py-10">
      <h1 className="text-[clamp(2.75rem,9vw,5rem)]">
        <Logo />
      </h1>
      <p className="mt-6 max-w-md text-lg leading-relaxed text-muted">
        Ask a question, paste some code, or start with one of these.
      </p>
      <ul className="mt-8 border-t border-line">
        {SUGGESTED_PROMPTS.map((prompt) => (
          <li key={prompt} className="border-b border-line">
            <button
              type="button"
              onClick={() => onSelectPrompt(prompt)}
              className="w-full px-2 py-3.5 text-left transition-colors hover:bg-panel"
            >
              {prompt}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
