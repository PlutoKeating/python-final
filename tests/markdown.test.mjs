import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { preprocess, autolink } from '../src/components/markdownPreprocess.js';
import { tokenizePython } from '../src/components/pythonHighlight.js';
import { glossary, glossaryFor } from '../src/glossary.js';

test('preprocess leaves code intact while highlighting ==mark== in prose', () => {
  const src = [
    '`if x == 1 and y == 2:` stays inline.',
    '',
    '```python',
    'if x == 1 and y == 2:',
    '    print("== ok ==")',
    '```',
    '',
    '==重点==',
  ].join('\n');
  const out = preprocess(src, []);
  assert.ok(out.includes('`if x == 1 and y == 2:`'));
  assert.ok(out.includes('```python\nif x == 1 and y == 2:\n    print("== ok ==")\n```'));
  assert.ok(out.includes('<strong class="kw">重点</strong>'));
  assert.equal(preprocess('In prose a == b == c stays intact.', []), 'In prose a == b == c stays intact.');
});

test('autolink matches whole terms longest-first and skips code and HTML attributes', () => {
  const src = [
    '<details open><summary>Note</summary>',
    '',
    'a list method and a List and a tuple.',
    '',
    '`list` in inline code and',
    '',
    '```',
    'list',
    '```',
    '',
    '</details>',
  ].join('\n');
  const out = preprocess(src, ['list', 'list method', 'tuple']);
  assert.ok(out.includes('<details open>'));
  assert.ok(out.includes('<abbr data-term="list method">list method</abbr>'));
  assert.ok(out.includes('<abbr data-term="list">List</abbr>'));
  assert.ok(out.includes('<abbr data-term="tuple">tuple</abbr>'));
  assert.ok(out.includes('`list`'));
  assert.ok(out.includes('```\nlist\n```'));
  // longest match wins: the word "list" inside "list method" is not a second abbr
  assert.equal((out.match(/data-term="list"/g) || []).length, 1);
});

test('autolink keeps existing term markup and HTML tags untouched', () => {
  const out = autolink('A <abbr data-term="list">list</abbr> and [[list|list]] and list.', ['list']);
  assert.equal(out, 'A <abbr data-term="list">list</abbr> and [[list|list]] and [[list|list]].');
});

test('tokenizePython preserves the exact source and classifies keywords, functions, comments, strings and numbers', () => {
  const code = 'def area(w, h=2):\n    # note\n    return w * h  # ==\nprint(area(3, 4))\n';
  const tokens = tokenizePython(code);
  assert.equal(tokens.map((t) => t.text).join(''), code);
  assert.ok(tokens.some((t) => t.type === 'kw' && t.text === 'def'));
  assert.ok(tokens.some((t) => t.type === 'fn' && t.text === 'area'));
  assert.ok(tokens.some((t) => t.type === 'com' && t.text.includes('# note')));
  assert.ok(tokens.some((t) => t.type === 'builtin' && t.text === 'print'));
  assert.ok(tokens.some((t) => t.type === 'num' && t.text === '3'));

  const hashInString = tokenizePython('x = "a#b"');
  assert.ok(hashInString.some((t) => t.type === 'str' && t.text === '"a#b"'));
  assert.equal(hashInString.some((t) => t.type === 'com'), false);
  assert.equal(hashInString.map((t) => t.text).join(''), 'x = "a#b"');

  const unterminated = 'x = "abc';
  const toks = tokenizePython(unterminated);
  assert.equal(toks.map((t) => t.text).join(''), unterminated);

  const cls = tokenizePython('class Dog(Animal):\n    pass');
  assert.ok(cls.some((t) => t.type === 'fn' && t.text === 'Dog'));
  assert.ok(cls.some((t) => t.type === 'kw' && t.text === 'class'));

  const fstr = tokenizePython('print(f"{x:.2f}")');
  assert.ok(fstr.some((t) => t.type === 'str' && t.text === 'f"{x:.2f}"'));

  const nums = tokenizePython('print(0xFF, 0b101, 1e5, 2.5e-3)');
  assert.equal(nums.map((t) => t.text).join(''), 'print(0xFF, 0b101, 1e5, 2.5e-3)');
  for (const literal of ['0xFF', '0b101', '1e5', '2.5e-3']) {
    assert.ok(nums.some((t) => t.type === 'num' && t.text === literal), literal);
  }
});

test('glossary exposes lookup, sorted patterns and a split regex', () => {
  const term = glossary.lookup('list');
  assert.ok(term && term.zh.length > 0 && term.def.length > 0);
  assert.equal(terminologyHas('tuple'), true);
  const lens = glossary.patterns.map((p) => p.length);
  assert.deepEqual(lens, [...lens].sort((a, b) => b - a));
  assert.ok(glossaryFor('d2').lookup('tuple'));
  assert.match(glossaryFor('d3').lookup('pop').def, /dict\.pop/);
  assert.match(glossaryFor('d3').lookup('remove').def, /set\.remove/);
  assert.match(glossaryFor('d2').lookup('pop').def, /list\.pop/);
  const parts = 'A keyword argument and a list'.split(glossary.words);
  assert.ok(parts.includes('keyword argument'));
  assert.ok(parts.includes('list'));
});

function terminologyHas(word) {
  const t = glossary.lookup(word);
  return !!(t && t.zh && t.def);
}

test('Markdown renders GFM, raw details, python fences and terms without literal bold', async () => {
  const { createServer } = await import('vite');
  const server = await createServer({
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'error',
    optimizeDeps: { noDiscovery: true },
  });
  try {
    const { default: Markdown } = await server.ssrLoadModule('/src/components/Markdown.jsx');
    const source = [
      '> **一句话**：一个 list method 就是有序的可变序列。',
      '',
      '## 先懂概念',
      '',
      'Use `list` in code and list in prose.',
      '',
      '<details>',
      '<summary>标准答案</summary>',
      '',
      '```python',
      'def area(w, h=2):',
      '    return w * h  # note',
      'print(area(3, 4))',
      '```',
      '',
      '</details>',
    ].join('\n');
    const html = renderToStaticMarkup(React.createElement(Markdown, { source, glossary }));
    assert.ok(html.includes('<details>'));
    assert.ok(html.includes('class="tok tok-kw"'));
    assert.ok(html.includes('aria-label="术语：list"'));
    const withoutPre = html.replace(/<pre[\s\S]*?<\/pre>/g, '');
    assert.equal(/\*\*[^*\n]+\*\*/.test(withoutPre), false);
  } finally {
    await server.close();
  }
});
