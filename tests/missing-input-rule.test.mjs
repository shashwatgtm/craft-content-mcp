import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { after, before, mock, test } from 'node:test';
import handle from '../netlify/functions/mcp.mjs';

const read = path => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
const cases = read('./fixtures/missing-input-cases.json');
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

// The eight original tools use complete calls on the live sync. The ninth includes
// the approved wording in all four drafts from the outcome repair in 13.
const baseline = read('./fixtures/missing-input-baseline.json');
test('the live tool inventory and schema bytes match the base', async () => {
  const { tools } = await rpc('tools/list');
  const expected = Object.keys(baseline.answers).sort();
  assert.deepEqual(tools.map(tool => tool.name).sort(), expected);
  assert.deepEqual(cases.map(testCase => testCase.tool).sort(), expected);
  assert.equal(digest(definitions(tools)), baseline.definitions);
  const initialize = await rpc('initialize', { protocolVersion: '2025-03-26', capabilities: {}, clientInfo: { name: 'regression', version: '1' } });
  assert.deepEqual(initialize.serverInfo, baseline.serverInfo);
});

for (const { tool, args, field, label } of cases) {
  test(tool + ' preserves the bytes of a complete call', async () => {
    const result = await call(tool, args);
    assert.equal(result.isError, undefined);
    if (tool === 'customer_result_to_content') {
      const { assets, status } = result.structuredContent;
      assert.equal(status, 'pass');
      assert.equal(assets.length, 4);
      for (const { name, text } of assets) assert.ok(text.includes(args.exact_sentence), name);
    }
    assert.equal(digest(result), baseline.answers[tool]);
  });

  test(tool + ' names missing ' + field, async () => {
    const incomplete = structuredClone(args);
    delete incomplete[field];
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
    for (const value of [undefined, null, '  ']) {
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

test('the approval prompt names the nested status and respects false answers', async () => {
  const { tool, args } = cases.find(row => row.tool === 'customer_result_to_content');
  for (const value of [undefined, null, '  ']) {
    const result = await call(tool, { ...args, approval: {status: value}, measured_result: false });
    assert.equal(result.isError, true);
    assert.equal(answer(result), 'MISSING: approval status\nSupply the approval status as written, public page or none.');
  }
});

for (const [published, field, label] of [
  [false, 'challenge', 'challenge'],
  [false, 'solution', 'solution'],
  [true, 'published_story', 'published story'],
]) {
  test('drafts are held for a missing ' + label, async () => {
    const { tool, args } = cases.find(row => row.tool === 'customer_result_to_content');
    for (const value of [undefined, null, '  ']) {
      const result = await call(tool, { ...args, story_published: published, [field]: value });
      assert.equal(result.structuredContent.status, 'held');
      assert.deepEqual(result.structuredContent.assets, []);
      const prompts = result.structuredContent.gaps.filter(gap => gap.startsWith('MISSING:'));
      assert.equal(prompts.length, 1);
      assert.equal(prompts[0].split('\n')[0], 'MISSING: ' + label);
      assert.match(prompts[0].split('\n')[1], /^Supply \S.*\.$/);
      assert.ok(answer(result).includes('\n- ' + prompts[0] + '\n'));
    }
  });
}

test('every required field has a specific Supply instruction beyond the field name', async () => {
  const {tools} = await rpc('tools/list');
  for (const {name, inputSchema} of tools) {
    const result = await call(name, {});
    const lines = answer(result).trim().split(/\n\n/);
    assert.equal(lines.length, inputSchema.required.length, name);
    for (const line of lines) {
      const [marker, instruction] = line.split('\n');
      assert.match(marker, /^MISSING: /);
      assert.match(instruction, /^Supply .+\.$/);
      assert.notEqual(instruction.replace(/^Supply (?:the )?/, '').slice(0, -1), marker.slice(9));
      assert.doesNotMatch(instruction, /^Supply a value for /);
    }
  }
});

test('each missing story fact has its own exact bullet and supply instruction', async () => {
  const { tool, args } = cases.find(row => row.tool === 'customer_result_to_content');
  const prompts = {
    buyer_view: 'MISSING: your view\nSupply your own view in whole sentences before drafting.',
    challenge: 'MISSING: challenge\nSupply the approved customer challenge.',
    solution: 'MISSING: solution\nSupply the approved change the customer made.',
  };
  const story = { ...args, story_published: false };
  for (const [key, prompt] of Object.entries(prompts)) {
    for (const value of [undefined, '', '   ']) {
      const result = await call(tool, { ...story, [key]: value });
      const bullet = '- ' + prompt;
      if (key !== 'buyer_view' && value === '') {
        // An explicit empty string violates minLength for challenge and solution.
        assert.equal(result.isError, true);
        assert.equal(result.structuredContent, undefined);
        assert.equal(answer(result), bullet);
      } else {
        assert.equal(result.isError, undefined);
        assert.equal(result.structuredContent.status, 'held');
        assert.deepEqual(result.structuredContent.assets, []);
        assert.deepEqual(result.structuredContent.gaps.filter(g => g.startsWith('MISSING:')), [prompt]);
        assert.ok(answer(result).includes('\n' + bullet + '\n'));
      }
    }
  }
  const all = await call(tool, { ...story, buyer_view: undefined, challenge: undefined, solution: undefined });
  assert.deepEqual(all.structuredContent.gaps.filter(g => g.startsWith('MISSING:')), Object.values(prompts));
  for (const prompt of Object.values(prompts)) assert.equal(answer(all).split('\n- ' + prompt + '\n').length, 2);
});
