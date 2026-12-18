import test from 'node:test';
import assert from 'node:assert/strict';
import { terms } from '../src/terms.js';
import { glossary } from '../src/glossary.js';

test('term list has at least 80 complete entries', () => {
  assert.ok(Array.isArray(terms));
  assert.ok(terms.length >= 80, `only ${terms.length} terms`);
  for (const entry of terms) {
    assert.equal(entry.length, 3);
    for (const field of entry) {
      assert.equal(typeof field, 'string');
      assert.ok(field.trim().length > 0);
    }
    for (const name of entry[0].split('|')) assert.ok(name.trim().length > 0);
  }
});

test('aliases map to a single meaning across the base glossary', () => {
  const seen = new Map();
  for (const [names, zh] of terms) {
    for (const name of names.split('|')) {
      const key = name.trim().toLowerCase();
      if (seen.has(key)) assert.equal(seen.get(key), zh, `alias ${key} maps to two meanings`);
      seen.set(key, zh);
      assert.ok(glossary.lookup(key), `lookup misses ${key}`);
    }
  }
});
