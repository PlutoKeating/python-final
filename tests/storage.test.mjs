import test from 'node:test';
import assert from 'node:assert/strict';
import { getStorage, readJson, writeJson } from '../src/storage.js';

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

test('getStorage returns null when the storage getter throws (blocked site data)', () => {
  const win = {};
  Object.defineProperty(win, 'localStorage', { get() { throw new Error('SecurityError'); } });
  Object.defineProperty(win, 'sessionStorage', { get() { throw new Error('SecurityError'); } });
  assert.equal(getStorage(win, 'localStorage'), null);
  assert.equal(getStorage(win, 'sessionStorage'), null);
  assert.deepEqual(readJson(getStorage(win, 'localStorage'), 'k', {}), {});
  assert.equal(writeJson(getStorage(win, 'localStorage'), 'k', {}), false);
  assert.equal(getStorage(null, 'localStorage'), null);
  const ok = { localStorage: memoryStorage() };
  assert.equal(getStorage(ok, 'localStorage').setItem instanceof Function, true);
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
