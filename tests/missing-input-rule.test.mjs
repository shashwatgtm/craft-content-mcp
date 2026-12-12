import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { after, before, mock, test } from 'node:test';
import handle from '../netlify/functions/mcp.mjs';

const read = path => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
const cases = read('./fixtures/missing-input-cases.json');
const live = read('../docs/live-tools-list-20261201.json');
const now = Date.UTC(2026, 10, 16, 12);
let requestId = 0;

async function rpc(method, params = {}) {
  const id = ++requestId;
  const response = await handle(new Request('https://offline.invalid/mcp', {
    method: 'POST',
    headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream' },
    body: JSON.stringify({ jsonrpc: '2.0', id, method, params }),
  }));
  assert.equal(response.status, 200);
  const message = await response.json();
  assert.equal(message.id, id);
  assert.equal(message.error, undefined);
  return message.result;
}

const call = (name, args) => rpc('tools/call', { name, arguments: args });
const answer = result => result.content.filter(part => part.type === 'text').map(part => part.text).join('\n');
const digest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const definitions = tools => tools.map(({ name, description, inputSchema, outputSchema }) => ({ name, description, inputSchema, outputSchema }));

before(() => mock.timers.enable({ apis: ['Date'], now }));
after(() => mock.timers.reset());

const baseline = read('./fixtures/missing-input-baseline.json');
test('the live tool inventory and schema bytes match the base', async () => {
  const { tools } = await rpc('tools/list');
  const expected = live.result.tools.map(tool => tool.name).sort();
  assert.deepEqual(tools.map(tool => tool.name).sort(), expected);
  assert.deepEqual(cases.map(testCase => testCase.tool).sort(), expected);
  assert.equal(digest(definitions(tools)), baseline.definitions);
  const initialize = await rpc('initialize', { protocolVersion: '2025-03-26', capabilities: {}, clientInfo: { name: 'regression', version: '1' } });
  assert.deepEqual(initialize.serverInfo, baseline.serverInfo);
});

for (const { tool, args, field, label, blank } of cases) {
  test(tool + ' preserves the bytes of a complete call', async () => {
    const result = await call(tool, args);
    assert.equal(result.isError, undefined, answer(result));
    assert.equal(digest(result), baseline.answers[tool], answer(result));
  });

  test(tool + ' names missing ' + field, async () => {
    const incomplete = structuredClone(args);
    const path = field.split('.');
    const holder = path.slice(0, -1).reduce((value, key) => value[key], incomplete);
    if (blank) holder[path.at(-1)] = '';
    else delete holder[path.at(-1)];
    const result = await call(tool, incomplete);
    assert.equal(result.isError, tool === 'case_study_generator' ? undefined : true, answer(result));
    assert.equal(result.structuredContent, undefined);
    const lines = answer(result).split('\n');
    const marker = lines.indexOf('MISSING: ' + label);
    assert.ok(marker !== -1, answer(result));
    assert.match(lines[marker + 1], /^Supply \S.*\.$/);
    assert.doesNotMatch(answer(result), /[\u2013\u2014]/u);
  });
}

test('the sweep approved sentence is present and passes the lock check in all four assets', async () => {
  const args = read('./fixtures/missing-input-sweep-case.json');
  const { structuredContent } = await call('customer_result_to_content', args);
  assert.equal(structuredContent.assets.length, 4);
  for (const asset of structuredContent.assets) {
    assert.ok(asset.text.includes('**Reported wording**\n\n' + args.exact_sentence), asset.name);
    assert.equal(structuredContent.checks.find(check => check.asset === asset.name).sentence, true);
  }
  assert.equal(structuredContent.status, 'pass');
});

for (const [field, label, instruction] of [
  ['buyer_view', 'your view', /your own view in whole sentences/],
  ['buyer_role', 'who is writing', /vendor or an outside writer/],
]) {
  test('seller prompts describe ' + label + ' without changing the wire field', async () => {
    const { tool, args } = cases.find(row => row.tool === 'customer_result_to_content');
    for (const value of [undefined, '  ']) {
      const result = await call(tool, { ...args, [field]: value });
      const text = answer(result);
      assert.doesNotMatch(text, /MISSING:[^\n]*\bbuyer\b/i);
      assert.ok(text.includes('MISSING: ' + label + '\nSupply '), text);
      assert.match(text, instruction);
      if (field === 'buyer_role') assert.equal(result.isError, true);
      else {
        assert.equal(result.structuredContent.status, 'held');
        assert.deepEqual(result.structuredContent.assets, []);
      }
    }
  });
}
