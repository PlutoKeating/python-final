import React, { useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import Term from './Term.jsx';
import CodeBlock from './CodeBlock.jsx';
import { preprocess } from './markdownPreprocess.js';

function makeComponents(lookup) {
  return {
    table: ({ node, ...props }) => <div className="tbl"><table {...props} /></div>,
    abbr: ({ node, children, ...props }) => {
      const key = props['data-term'];
      const term = key && lookup ? lookup(key) : null;
      return term ? <Term term={term}>{children}</Term> : <abbr {...props}>{children}</abbr>;
    },
    code: ({ node, className, children, ...props }) => (
      <code className={className} {...props}>{children}</code>
    ),
    pre: ({ node, children, ...props }) => {
      const child = Array.isArray(children) ? children[0] : children;
      const className = child?.props?.className || '';
      if (/language-python\b/.test(className)) {
        return <CodeBlock code={String(child.props.children ?? '').replace(/\n$/, '')} />;
      }
      return <pre {...props}>{children}</pre>;
    },
  };
}

export default function Markdown({ source, glossary }) {
  const text = useMemo(() => preprocess(source, glossary?.patterns), [source, glossary]);
  const components = useMemo(() => makeComponents(glossary?.lookup), [glossary]);
  return (
    <div className="md">
      <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]} components={components}>
        {text}
      </ReactMarkdown>
    </div>
  );
}
