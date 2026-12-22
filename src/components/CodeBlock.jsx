import { PrismLight as SyntaxHighlighter } from 'react-syntax-highlighter';
import bash from 'react-syntax-highlighter/dist/esm/languages/prism/bash';
import css from 'react-syntax-highlighter/dist/esm/languages/prism/css';
import docker from 'react-syntax-highlighter/dist/esm/languages/prism/docker';
import java from 'react-syntax-highlighter/dist/esm/languages/prism/java';
import javascript from 'react-syntax-highlighter/dist/esm/languages/prism/javascript';
import json from 'react-syntax-highlighter/dist/esm/languages/prism/json';
import jsx from 'react-syntax-highlighter/dist/esm/languages/prism/jsx';
import kotlin from 'react-syntax-highlighter/dist/esm/languages/prism/kotlin';
import markup from 'react-syntax-highlighter/dist/esm/languages/prism/markup';
import properties from 'react-syntax-highlighter/dist/esm/languages/prism/properties';
import python from 'react-syntax-highlighter/dist/esm/languages/prism/python';
import sql from 'react-syntax-highlighter/dist/esm/languages/prism/sql';
import typescript from 'react-syntax-highlighter/dist/esm/languages/prism/typescript';
import yaml from 'react-syntax-highlighter/dist/esm/languages/prism/yaml';
import nightOwl from 'react-syntax-highlighter/dist/esm/styles/prism/night-owl';
import CopyButton from './CopyButton.jsx';

// Only common languages are bundled. Import and add more here when needed.
const languages = { bash, css, docker, java, javascript, json, jsx, kotlin, markup, properties, python, sql, typescript, yaml };
for (const [name, definition] of Object.entries(languages)) SyntaxHighlighter.registerLanguage(name, definition);

const ALIASES = {
  js: 'javascript', ts: 'typescript', tsx: 'typescript', py: 'python', sh: 'bash', shell: 'bash',
  html: 'markup', xml: 'markup', yml: 'yaml', dockerfile: 'docker', kt: 'kotlin',
};

export default function CodeBlock({ code, language = '' }) {
  const name = language.toLowerCase();
  const resolved = ALIASES[name] ?? name;

  return (
    <div className="overflow-hidden rounded-lg bg-code text-[#d6e4ea]">
      <div className="flex items-center justify-between border-b border-white/10 py-1 pr-1.5 pl-4 text-xs text-[#9fb5bf]">
        <span>{language || 'Code'}</span>
        <CopyButton
          text={code}
          label="Copy code"
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 transition-colors hover:bg-white/10 hover:text-white"
        />
      </div>
      <SyntaxHighlighter
        language={languages[resolved] ? resolved : 'text'}
        style={nightOwl}
        customStyle={{ margin: 0, padding: '0.9rem 1rem', background: 'transparent', fontSize: '0.84rem', lineHeight: 1.65 }}
        codeTagProps={{ style: { fontFamily: 'var(--font-mono)' } }}
        tabIndex={0}
      >
        {code}
      </SyntaxHighlighter>
    </div>
  );
}
