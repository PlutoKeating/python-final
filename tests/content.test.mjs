import test from 'node:test';
import assert from 'node:assert/strict';
import { labelExamples, splitSelfTest, breakSubparts } from '../src/content.js';

test('labelExamples names the first example 主练 and the rest 加练 with their order', () => {
  const md = [
    '## 动笔练习',
    '',
    '### 例 1 · Mock Q1 改编',
    'body',
    '### 例 2 · Ex1 Q2 改编',
    'body',
    '### 例 3 · Handout Ch2 I.5 改编',
  ].join('\n');
  assert.equal(
    labelExamples(md),
    [
      '## 动笔练习',
      '',
      '### 主练 · Mock Q1 改编',
      'body',
      '### 加练 1 · Ex1 Q2 改编',
      'body',
      '### 加练 2 · Handout Ch2 I.5 改编',
    ].join('\n'),
  );
});

test('splitSelfTest splits the intro from ten numbered questions', () => {
  const md = ['Intro paragraph.', '', ...Array.from({ length: 10 }, (_, i) => `### ${String(i + 1).padStart(2, '0')}\nQuestion ${i + 1}.`)].join('\n');
  const { intro, questions } = splitSelfTest(md);
  assert.ok(intro.startsWith('Intro paragraph.'));
  assert.equal(questions.length, 10);
  assert.ok(questions[0].startsWith('### 01'));
  assert.ok(questions[9].startsWith('### 10'));
});

test('breakSubparts adds a hard line break before quoted subparts only', () => {
  const src = '> (a) first\n> (b) second\n> normal line\n> (ii) roman';
  const out = breakSubparts(src);
  assert.equal(out, '> (a) first  \n> (b) second\n> normal line  \n> (ii) roman');
});
