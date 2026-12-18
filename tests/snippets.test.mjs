import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const DIR = path.join(process.cwd(), 'tests/snippets');
const hasPython = spawnSync('python3', ['--version']).status === 0;

test('every recorded output snippet reproduces its exact stdout', { skip: !hasPython && 'python3 is not available' }, () => {
  assert.ok(fs.existsSync(DIR), 'tests/snippets directory is missing');
  const files = fs.readdirSync(DIR).filter((f) => f.endsWith('.json')).sort();
  assert.ok(files.length > 0, 'no snippet files');
  const seen = new Set();
  let count = 0;
  for (const file of files) {
    const rows = JSON.parse(fs.readFileSync(path.join(DIR, file), 'utf8'));
    assert.ok(Array.isArray(rows), file);
    for (const row of rows) {
      assert.equal(typeof row.id, 'string', file);
      assert.equal(typeof row.code, 'string', `${file}: ${row.id} code`);
      assert.equal(typeof row.stdout, 'string', `${file}: ${row.id} stdout`);
      assert.ok(!seen.has(row.id), `duplicate snippet id ${row.id}`);
      seen.add(row.id);
      const r = spawnSync('python3', ['-I', '-c', row.code], {
        input: row.stdin ?? '',
        encoding: 'utf8',
        timeout: 5000,
      });
      assert.equal(r.status, 0, `${row.id}: python exited ${r.status}\n${r.stderr}`);
      assert.equal(r.stdout, row.stdout, `${row.id}: stdout mismatch`);
      count += 1;
    }
  }
  assert.ok(count >= 1, 'no snippets checked');
});
