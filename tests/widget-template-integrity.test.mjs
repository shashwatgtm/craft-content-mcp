import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

test('M2 local widget generators refuse changed templates before writing any output', t => {
  const dir = mkdtempSync(join(tmpdir(), 'craft-templates-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const source = new URL('../', import.meta.url);
  for (const path of ['scripts', 'public/assets/fonts']) {
    cpSync(new URL(path, source), join(dir, path), { recursive: true });
  }
  mkdirSync(join(dir, 'src'));
  const run = (...args) => spawnSync(process.execPath, ['scripts/sync-helix-results.mjs', ...args], { cwd: dir, encoding: 'utf8' });
  const shared = 'scripts/chain-results-base.html';
  for (const path of [shared, 'scripts/widget-base.html']) {
    const file = join(dir, path);
    const original = readFileSync(file);
    writeFileSync(file, Buffer.concat([original, Buffer.from(' ')]));
    for (const result of [run(), run(path)]) {
      assert.notEqual(result.status, 0);
      assert.match(result.stderr, /sha256 .* differs/);
    }
    assert.deepEqual(readdirSync(join(dir, 'src')), []);
    writeFileSync(file, original);
  }
  for (const result of [run(), run(shared)]) assert.equal(result.status, 0, result.stderr);
  for (const file of ['helix-results-html.ts', 'widget-document.ts']) {
    assert.deepEqual(readFileSync(join(dir, 'src', file)), readFileSync(new URL('src/' + file, source)));
  }
});
