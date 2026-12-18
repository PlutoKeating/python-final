import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { MODULES, ALL_CARDS, minutesOf } from '../src/manifest.js';

const ROOT = process.cwd();
const CARDS_DIR = path.join(ROOT, 'cards');
const BANNED = ['底线是', '深入探讨', '值得注意的是', '真正地', '简而言之'];
const EXPECTED_MINUTES = { basics: 18, data: 20, flow: 15, functions: 17, files: 10, oop: 14, exam: 6, kit: 20 };
const hasPython = spawnSync('python3', ['--version']).status === 0;

function readCardIds() {
  if (!fs.existsSync(CARDS_DIR)) return [];
  return fs.readdirSync(CARDS_DIR).filter((f) => f.endsWith('.md')).map((f) => f.replace(/\.md$/, '')).sort();
}

test('card files in cards/ belong to the manifest and complete modules match their minute budgets', () => {
  const files = readCardIds();
  assert.ok(files.length > 0, 'cards/ has no Markdown files yet');
  const ids = new Set(ALL_CARDS.map((c) => c.id));
  for (const id of files) assert.ok(ids.has(id), `cards/${id}.md is not in the manifest`);
  for (const m of MODULES) {
    if (m.cards.every((c) => files.includes(c.id))) {
      assert.equal(minutesOf(m.cards), EXPECTED_MINUTES[m.id], `module ${m.id} minutes`);
    }
  }
});

test('every card follows the lesson structure with English prompts, folded answers and sources', () => {
  const allIds = new Set(ALL_CARDS.map((c) => c.id));
  // k1 is the closed-book self test: ten ### NN questions instead of 例 blocks (covered by complete.test.mjs).
  for (const id of readCardIds().filter((cardId) => cardId !== 'k1')) {
    const raw = fs.readFileSync(path.join(CARDS_DIR, `${id}.md`), 'utf8');
    assert.match(raw, /^> \*\*一句话\*\*：/, id);
    assert.equal(raw.includes('****'), false, `${id} contains ****`);
    for (const phrase of BANNED) assert.equal(raw.includes(phrase), false, `${id} contains banned phrase ${phrase}`);

    const [lesson, practice] = raw.split(/^## 动笔练习\s*$/m);
    assert.ok(lesson, `${id} missing ## 先懂概念/动笔练习 split`);
    assert.match(lesson, /^## 先懂概念\s*$/m, id);
    assert.match(lesson, /^\*\*换个问法\*\* .+/m, id);
    assert.doesNotMatch(lesson, /^### 例 /m, id);
    assert.ok(practice, `${id} missing 动笔练习`);

    assert.match(practice, /^### 例 1 · (Handout|Mock|Ex\d)/m, `${id} first example needs a source`);
    assert.ok(practice.indexOf('### 例 1 · ') >= 0, id);
    const beforeFirst = practice.slice(0, practice.indexOf('### 例 1 · '));
    assert.equal(/^### /m.test(beforeFirst), false, `${id} has an example heading before 例 1`);

    const chunks = practice.split(/^### /m).slice(1);
    assert.ok(chunks.length >= 1 && chunks.length <= 3, `${id} has ${chunks.length} examples`);
    for (const chunk of chunks) {
      const [titleLine, ...restLines] = chunk.split('\n');
      assert.match(titleLine, /^例 \d+ · (Handout|Mock|Ex\d)[^\n]*$/, `${id}: ${titleLine}`);
      const body = restLines.join('\n');
      assert.ok(body.includes('**题意**'), `${id} ${titleLine} missing 题意`);
      assert.ok(body.includes('**思路**'), `${id} ${titleLine} missing 思路`);
      assert.ok(body.includes('<details>'), `${id} ${titleLine} missing details`);
      assert.ok(body.includes('<summary>标准答案</summary>'), `${id} ${titleLine} missing summary`);
      assert.ok(body.includes('</details>'), `${id} ${titleLine} missing details close`);
      const prompt = body.split('**题意**')[0];
      assert.ok(prompt.trim().length > 0, `${id} ${titleLine} has an empty prompt`);
      assert.equal(/[\u4e00-\u9fff]/.test(prompt), false, `${id} ${titleLine} prompt must be English`);

      const lines = body.split('\n');
      lines.forEach((line, i) => {
        if (line === '<details>') assert.match(lines[i + 1] || '', /^<summary>标准答案<\/summary>$/, `${id} ${titleLine}: details needs summary next`);
        if (line === '<summary>标准答案</summary>') assert.equal(lines[i + 1], '', `${id} ${titleLine}: blank line after summary`);
        if (line === '</details>') assert.equal(lines[i - 1], '', `${id} ${titleLine}: blank line before </details>`);
      });
    }
    assert.match(raw, /^\*\*自查\*\* /m, `${id} missing 自查`);
    assert.ok((raw.match(/^\*\*自查\*\* /gm) || []).length >= 1, id);

    for (const [, target] of raw.matchAll(/\]\(#\/([a-z0-9]+)\)/g)) {
      assert.ok(allIds.has(target), `${id} links to unknown card #/${target}`);
      assert.notEqual(target, id, `${id} links to itself`);
    }
  }
});

test('all ```python fences in cards parse as Python', { skip: !hasPython && 'python3 is not available' }, () => {
  let blocks = 0;
  for (const id of readCardIds()) {
    const raw = fs.readFileSync(path.join(CARDS_DIR, `${id}.md`), 'utf8');
    for (const [, code] of raw.matchAll(/```python\n([\s\S]*?)```/g)) {
      const r = spawnSync('python3', ['-c', 'import ast, sys; ast.parse(sys.stdin.read())'], {
        input: code,
        encoding: 'utf8',
      });
      assert.equal(r.status, 0, `${id} has invalid python fence:\n${code}\n${r.stderr}`);
      blocks += 1;
    }
  }
  assert.ok(blocks > 0, 'no python fences found');
});
