import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import test from 'node:test';

test('repository root contains no dated release checks or fix reports', () => {
  const root = new URL('../', import.meta.url);
  const reports = readdirSync(root, { withFileTypes: true })
    .filter(entry => !entry.isDirectory() && /^(?:RELEASE-CHECK|FIX-REPORT)-\d{8}\.md$/.test(entry.name))
    .map(entry => entry.name);

  assert.deepEqual(reports, []);
});
