import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MODULES, ALL_CARDS, minutesOf } from '../src/manifest.js';

const ROOT = process.cwd();
const CARDS_DIR = path.join(ROOT, 'cards');
const EXPECTED_MINUTES = { basics: 18, data: 20, flow: 15, functions: 17, files: 10, oop: 14, exam: 6, kit: 20 };
const BANNED = ['底线是', '深入探讨', '值得注意的是', '真正地', '简而言之'];
const read = (id) => fs.readFileSync(path.join(CARDS_DIR, `${id}.md`), 'utf8');

test('all 23 cards exist with no extras and every module matches its minute budget', () => {
  const files = fs.readdirSync(CARDS_DIR).filter((f) => f.endsWith('.md')).map((f) => f.replace(/\.md$/, '')).sort();
  assert.deepEqual(files, ALL_CARDS.map((c) => c.id).sort());
  for (const m of MODULES) assert.equal(minutesOf(m.cards), EXPECTED_MINUTES[m.id], m.id);
  assert.equal(ALL_CARDS.length, 23);
  assert.equal(minutesOf(ALL_CARDS), 120);
  assert.equal(minutesOf(ALL_CARDS.filter((c) => c.moduleId !== 'kit')), 100);
});

test('self test has ten English questions with folded answers and valid back links', () => {
  const raw = read('k1');
  const questions = raw.split(/(?=^### \d+\s*$)/m).slice(1);
  assert.equal(questions.length, 10);
  questions.forEach((q, i) => {
    assert.ok(q.startsWith(`### ${String(i + 1).padStart(2, '0')}`), `question ${i + 1} heading`);
    const [prompt, rest] = q.split('<details>');
    assert.ok(prompt && rest, `question ${i + 1} needs a prompt and details`);
    const promptText = prompt.replace(/^### \d+\s*$/m, '');
    assert.equal(/[\u4e00-\u9fff]/.test(promptText), false, `question ${i + 1} prompt contains Chinese`);
    assert.ok(rest.includes('<summary>核对答案</summary>'), `question ${i + 1} summary`);
    const link = rest.match(/\]\(#\/([a-z0-9]+)\)/);
    assert.ok(link, `question ${i + 1} missing back link`);
    assert.ok(ALL_CARDS.some((c) => c.id === link[1] && c.id !== 'k1'), `question ${i + 1} bad back link ${link[1]}`);
  });
  const intro = raw.split(/^### 01\s*$/m)[0];
  for (const token of ['2 分钟', '14 分钟', '4 分钟', '10 题', '9 题', '8 题', '7 题']) {
    assert.ok(intro.includes(token), `intro missing ${token}`);
  }
});

test('short-answer booklet lists 18 items with English prompts and at least five numbered points', () => {
  const raw = read('e1');
  const items = raw.split(/(?=^### \d+\s*$)/m).slice(1);
  assert.equal(items.length, 18);
  items.forEach((item, i) => {
    assert.ok(item.startsWith(`### ${i + 1}`), `e1 item ${i + 1} heading`);
    const [prompt, rest] = item.split('<details>');
    assert.ok(prompt && rest, `e1 item ${i + 1} needs details`);
    const promptText = prompt.replace(/^### \d+\s*$/m, '');
    assert.equal(/[\u4e00-\u9fff]/.test(promptText), false, `e1 item ${i + 1} prompt contains Chinese`);
    assert.ok(rest.includes('<summary>5 条要点</summary>'), `e1 item ${i + 1} summary`);
    const points = rest.match(/^\d+\.\s+\S/gm) || [];
    assert.ok(points.length >= 5, `e1 item ${i + 1} has ${points.length} numbered points`);
  });
});

test('every card keeps sourced examples, valid back links and clean prose', () => {
  const CONTRAST = /这不是[^。\n]{0,24}，?而是|——而非/;
  for (const card of ALL_CARDS) {
    const raw = read(card.id);
    for (const phrase of BANNED) assert.equal(raw.includes(phrase), false, `${card.id} contains banned phrase ${phrase}`);
    assert.equal(CONTRAST.test(raw), false, `${card.id} contains a banned contrast frame`);
    for (const [, target] of raw.matchAll(/\]\(#\/([a-z0-9]+)\)/g)) {
      assert.ok(ALL_CARDS.some((c) => c.id === target), `${card.id} links to unknown #/${target}`);
      assert.notEqual(target, card.id, `${card.id} links to itself`);
    }
    if (card.id !== 'k1') {
      for (const [, title] of raw.matchAll(/^### 例 \d+ · (.+)$/gm)) {
        assert.match(title, /^(Handout|Mock|Ex\d)/, `${card.id}: ${title}`);
      }
    }
  }
  const readme = path.join(ROOT, 'README.md');
  if (fs.existsSync(readme)) {
    const text = fs.readFileSync(readme, 'utf8');
    for (const phrase of BANNED) assert.equal(text.includes(phrase), false, `README contains banned phrase ${phrase}`);
    assert.equal(CONTRAST.test(text), false, 'README contains a banned contrast frame');
  }
});

test('every card renders through Markdown without literal bold or term markers', async () => {
  const { createServer } = await import('vite');
  const server = await createServer({
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'error',
    optimizeDeps: { noDiscovery: true },
  });
  try {
    const { default: Markdown } = await server.ssrLoadModule('/src/components/Markdown.jsx');
    const { glossaryFor } = await server.ssrLoadModule('/src/glossary.js');
    for (const card of ALL_CARDS) {
      const html = renderToStaticMarkup(
        React.createElement(Markdown, { source: read(card.id), glossary: glossaryFor(card.id) }),
      );
      assert.ok(html.length > 100, card.id);
      const visible = html
        .replace(/<(pre|code|script|style)[\s\S]*?<\/\1>/gi, '')
        .replace(/<[^>]+>/g, '');
      assert.equal(/\*\*[^*\n]+\*\*/.test(visible), false, `${card.id} leaves literal bold`);
      assert.equal(/\[\[[^\]]+\]\]/.test(visible), false, `${card.id} leaves literal term markers`);
      assert.equal(html.includes('data-term="undefined"'), false, card.id);
    }
  } finally {
    await server.close();
  }
});
