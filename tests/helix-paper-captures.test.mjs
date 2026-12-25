import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';

test('S1 current evidence covers every historical state and both widths', () => {
  const qa = new URL('../qa/helix-paper-restyle-20261225/', import.meta.url);
  const read = name => readFileSync(new URL(name, qa));
  const captures = folder => ['375', '1440'].flatMap(width =>
    readdirSync(new URL(folder + width + '/', qa)).filter(f => f.endsWith('.png'))
      .map(file => width + '/' + file)).sort();
  const history = captures('');
  const previous = new Set(captures('f1/'));
  assert.equal(history.length, 49);
  assert.equal(history.filter(name => !previous.has(name)).length, 35);
  assert.deepEqual(captures('f2/'), history);
  const { states } = JSON.parse(read('f2/browser.json'));
  const current = states.filter(row => row.capture);
  assert.deepEqual(current.map(row => row.capture).sort(), history);
  for (const { state, capture, sha256, marks } of current) {
    const png = read('f2/' + capture);
    assert.equal(capture, state + '.png');
    assert.ok(marks > 0, state);
    assert.equal(png.toString('hex', 0, 8), '89504e470d0a1a0a', capture);
    assert.equal(png.readUInt32BE(16), Number(state.split('/')[0]), capture);
    assert.equal(createHash('sha256').update(png).digest('hex'), sha256, capture);
    if (!previous.has(capture)) assert.ok(!png.equals(read(capture)), 'Stale capture ' + capture);
  }
});
