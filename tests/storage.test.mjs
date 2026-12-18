import test from 'node:test';
import assert from 'node:assert/strict';
import { readJson, writeJson } from '../src/storage.js';

function memoryStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
  };
}

test('readJson and writeJson round-trip objects', () => {
  const storage = memoryStorage();
  assert.equal(writeJson(storage, 'k', { a1: true, k1: true }), true);
  assert.deepEqual(readJson(storage, 'k', {}), { a1: true, k1: true });
  assert.deepEqual(readJson(storage, 'missing', { fallback: 1 }), { fallback: 1 });
});

test('readJson survives storage errors and corrupted JSON', () => {
  const broken = { getItem() { throw new Error('denied'); }, setItem() { throw new Error('denied'); } };
  assert.deepEqual(readJson(broken, 'k', {}), {});
  assert.equal(writeJson(broken, 'k', { a: 1 }), false);
  const bad = { getItem: () => '{oops', setItem() {} };
  assert.deepEqual(readJson(bad, 'k', { ok: true }), { ok: true });
  assert.deepEqual(readJson(null, 'k', { ok: true }), { ok: true });
  assert.equal(writeJson(null, 'k', {}), false);
});
