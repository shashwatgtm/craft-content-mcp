import test from 'node:test';
import assert from 'node:assert/strict';
import { writeFileSync, mkdtempSync, rmSync, existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

test('absolute ECHO_MODULE reaches the timing worker with literal hash and spaces', () => {
  const dir = mkdtempSync(resolve('node_modules', 'echo #'));
  try {
    const path = resolve(dir, 'module.mjs');
    // Isolate module loading from the real CPU benchmark, which runs once in its own test.
    writeFileSync(path, 'export const neutraliseText = input => input;');
    const run = spawnSync(process.execPath, ['--test', '--test-name-pattern=large and adversarial',
      'tests/run22-echo-gaps.test.mjs'], {
      encoding: 'utf8', env: { ...process.env, NODE_TEST_CONTEXT: undefined, ECHO_MODULE: path }
    });
    assert.equal(run.status, 0, run.stderr + run.stdout);
    assert.match(run.stdout, /Peak CPU total/);
  } finally {
    rmSync(dir, {recursive: true});
  }
});

test('absolute Windows ECHO_MODULE resolves to a file URL', async () => {
  const { echoModuleUrl } = await import('./helpers/echo-module.mjs');
  assert.equal(echoModuleUrl('C:\\work dir\\echo#1.mjs', import.meta.url).href, 'file:///C:/work%20dir/echo%231.mjs');
});

test('timing tests ship without a tar archive or an external archive link', () => {
  assert.equal(existsSync('docs/timing-tests-current-base-20261029.tar.gz'), false);
  for (const file of ['README.md', 'tests/run22-echo-gaps.test.mjs']) {
    assert.doesNotMatch(readFileSync(file, 'utf8'), /https?:\S+timing-tests\S*\.tar\.gz/i);
  }
});
