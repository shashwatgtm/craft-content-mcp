import assert from 'node:assert/strict';
import test from 'node:test';
import { suite } from './matrix.mjs';
import { snapshots } from './snapshots.mjs';
import { examples } from './fixtures.mjs';
import { contract } from './contracts.mjs';

const session = await suite('wave');
await snapshots(session, 'wave');

test('newsletter_source_check preserves evidence query fields but escapes embedded markup', async () => {
  const name = 'newsletter_source_check';
  const check = contract(session.tools.find(t => t.name === name));
  const args = structuredClone(examples[name]);
  const url = 'https://example.invalid/evidence?record=4&version=2#section';
  args.items[0].url = url;
  const result = await session.call(name, args);
  check(result);
  const unchanged = response => assert.equal(response.structuredContent.items[0].url, url);
  unchanged(result);
  const copy = structuredClone(result);
  copy.structuredContent.items[0].url = url.split('?')[0];
  assert.throws(() => unchanged(copy), assert.AssertionError);
  assert.throws(() => check(copy), assert.AssertionError);

  args.items[0].url = url + '<b>sample</b>';
  const hostile = await session.call(name, args);
  check(hostile);
  assert.doesNotMatch(JSON.stringify(hostile), /<\/?b>/);
});
