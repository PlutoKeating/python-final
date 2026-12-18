import React, { useMemo } from 'react';
import { tokenizePython } from './pythonHighlight.js';

export default function CodeBlock({ code }) {
  const tokens = useMemo(() => tokenizePython(code ?? ''), [code]);
  return (
    <pre className="code-block">
      <code>
        {tokens.map((t, i) => (
          <span key={i} className={'tok tok-' + t.type}>{t.text}</span>
        ))}
      </code>
    </pre>
  );
}
