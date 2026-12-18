import test from 'node:test';
import assert from 'node:assert/strict';
import { MODULES, ALL_CARDS, minutesOf, STORAGE_KEY } from '../src/manifest.js';

test('manifest has 7 study modules plus kit, unique ids, 100 + 20 minutes', () => {
  assert.deepEqual(MODULES.map((m) => m.id), ['basics', 'data', 'flow', 'functions', 'files', 'oop', 'exam', 'kit']);
  const ids = ALL_CARDS.map((c) => c.id);
  assert.equal(new Set(ids).size, 23);
  const study = ALL_CARDS.filter((c) => c.moduleId !== 'kit');
  assert.equal(study.length, 22);
  assert.equal(minutesOf(study), 100);
  assert.equal(minutesOf(ALL_CARDS), 120);
  assert.deepEqual(study.map((c) => c.id), ['a1', 'a2', 'a3', 'a4', 'd1', 'd2', 'd3', 'd4', 'c1', 'c2', 'c3', 'c4', 'f1', 'f2', 'f3', 'f4', 'i1', 'i2', 'o1', 'o2', 'o3', 'e1']);
  assert.equal(ALL_CARDS.at(-1).id, 'k1');
  assert.equal(ALL_CARDS.at(-1).minutes, 20);
  assert.equal(ALL_CARDS.at(-1).code, 'K1');
  assert.equal(STORAGE_KEY, 'python.final.v1');
});
