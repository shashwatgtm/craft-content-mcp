import assert from 'node:assert/strict';
import test, { after } from 'node:test';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { BUILD_PROFILE } from '../../dist/build-profile.js';
import { waveTools } from '../../dist/wave2-checkers.js';
import { reserveTools } from '../../dist/reserve-tools.js';
import { WIDGETS } from '../../dist/widget-registry.js';
import { examples, pastes } from './fixtures.mjs';
import { clean, contract, probes, validator } from './contracts.mjs';

export async function connect(profile, payload = 'meta') {
  // Each profile runs in a separate Node test process. Select it before the
  // server imports the profile dependent results registry. Never rebuild dist.
  Object.assign(BUILD_PROFILE, { profile, payload });
  const { createServer } = await import('../../dist/server.js');
  const server = createServer();
  const client = new Client({ name: 'contract', version: '1' });
  const [a, b] = InMemoryTransport.createLinkedPair();
  await Promise.all([server.connect(a), client.connect(b)]);
  after(async () => { await client.close(); await server.close(); });
  const { tools } = await client.listTools();
  const call = (name, args) => client.callTool({ name, arguments: structuredClone(args) });
  return { client, tools, call };
}

function* fields(schema, path = []) {
  for (const [key, node] of Object.entries(schema.properties ?? {})) {
    const next = [...path, key];
    yield [next, node];
    yield* fields(node, next);
  }
  if (schema.items) {
    const next = [...path, 0];
    yield [next, schema.items];
    yield* fields(schema.items, next);
  }
}

function change(base, path, value) {
  const args = structuredClone(base);
  const parent = path.slice(0, -1).reduce((v, k) => v[k], args);
  const key = path.at(-1);
  if (value !== undefined) parent[key] = value;
  else if (Array.isArray(parent)) parent.splice(key, 1);
  else delete parent[key];
  return args;
}

const longFields = ['interview_notes', 'source_content', 'content'];
const missingStoryPrompts = {
  challenge: 'MISSING: challenge\nSupply the approved customer challenge.',
  solution: 'MISSING: solution\nSupply the approved change the customer made.',
  buyer_view: 'MISSING: your view\nSupply your own view in whole sentences before drafting.',
};
function* mutations(path, node, sample) {
  yield ['missing', undefined];
  yield ['wrong type', node.type === 'object' ? 7 : { invalid: true }];
  yield ['wrong scalar', node.type === 'boolean' ? 'false' : false];
  const empty = node.type === 'array' ? [] : node.type === 'object' ? {} : '';
  yield ['empty', empty];
  if (node.type === 'string') yield ['blank', '   '];
  if (node.enum) {
    yield ['unknown choice', 'outside_choices'];
    for (const option of node.enum) yield ['choice ' + option, option];
  }
  if (node.minimum !== undefined) yield ['at minimum', node.minimum];
  if (node.maximum !== undefined) yield ['at maximum', node.maximum];
  if (node.minimum !== undefined) yield ['below minimum', node.minimum - 1];
  if (node.maximum !== undefined) yield ['above maximum', node.maximum + 1];
  if (node.type === 'integer') yield ['fraction', 1.5];
  if (node.type === 'boolean') yield ['outside boolean domain', 2];
  if (node.type === 'object') yield ['unknown member', { ...sample, extra: true }];
  if (node.type === 'array') {
    yield ['oversize', Array(node.maxItems + 1).fill(sample[0])];
  } else {
    const limit = node.maxLength ?? (longFields.includes(path.at(-1)) ? 100000 : 4000);
    const large = 'x'.repeat(limit + 1);
    yield ['oversize', node.type === 'object' ? { ...sample, extra: large } : large];
  }
  for (const [kind, [input, pattern]] of Object.entries(probes)) yield [kind, input, pattern];
}

function outcome(result, expected) {
  if (expected !== undefined) assert.equal(!!result.isError, expected, 'Unexpected error status');
}

function parameters(tool, call, check) {
  const { name, inputSchema } = tool;
  const validate = validator(inputSchema);
  for (const [path, node] of fields(inputSchema)) {
    const base = path[0] === 'pasted_text' ? pastes[name] : examples[name];
    const sample = path.reduce((v, k) => v[k], base);
    assert.notEqual(sample, undefined, name + ' ' + path.join('.'));
    for (const [rule, value, pattern] of mutations(path, node, sample)) {
      test([name, path.join('.'), rule].join(' '), async () => {
        const args = change(base, path, value);
        const invalid = !validate(args).valid;
        // Required text cannot be whitespace. Empty optional strings can be
        // treated as absent. Free text without a schema cap uses the HTTP limit.
        const required = !validate(change(base, path, undefined)).valid;
        const blank = typeof value === 'string' && !value.trim();
        const refuse = invalid || rule === 'oversize' || (blank && required);
        // 7a49b805 treats these absent and blank story facts alike before validation.
        const heldStory = name === 'customer_result_to_content' && Object.hasOwn(missingStoryPrompts, path.join('.'))
          && ['missing', 'empty', 'blank'].includes(rule);
        const expected = heldStory ? false : refuse ? true : (pattern || blank) ? undefined : false;
        const result = await call(name, args);
        check(result);
        outcome(result, expected);
        if (heldStory) {
          const prompt = missingStoryPrompts[path[0]];
          assert.equal(result.structuredContent.status, 'held');
          assert.deepEqual(result.structuredContent.gaps, [prompt]);
          const copy = structuredClone(result);
          copy.content[0].text = copy.content[0].text.replace(prompt, '- ' + prompt);
          copy._meta.helixResults.text = copy.content[0].text;
          assert.throws(() => check(copy), assert.AssertionError);
        }
        if (expected !== undefined) {
          assert.throws(() => outcome({ ...result, isError: !expected }, expected), /Unexpected error status/);
        }
        if (expected === undefined || heldStory) {
          // Either a safe success or a clean refusal. Neither may leak an exception.
          const copy = structuredClone(result);
          copy.content[0].text += '\nRangeError: invalid argument';
          assert.throws(() => check(copy), /Unsafe response/);
        }
        if (pattern) {
          clean(result, pattern);
          const tampered = structuredClone(result);
          tampered.content[0].text += '\n' + value;
          assert.throws(() => clean(tampered, pattern), /Unsafe response/);
        }
      });
    }
  }
}

export async function suite(profile, payload) {
  const { client, tools, call } = await connect(profile, payload);
  const wave = [...waveTools, ...reserveTools()].map(t => t.name);
  const names = Object.keys(examples).filter(n => profile === 'wave' || !wave.includes(n));
  test('Registry matches the fixed fixtures and profile', async () => {
    assert.deepEqual(tools.map(t => t.name).sort(), names.sort());
    assert.deepEqual(wave.sort(), ['handcrafted_voice_check', 'launch_copy_check', 'newsletter_source_check']);
    assert.deepEqual(Object.keys(WIDGETS).sort(), ['craft_content_improver', 'handcrafted_voice_check']);
    if (profile === 'current') for (const name of wave) {
      const result = await call(name, examples[name]);
      assert.equal(result.isError, true);
      assert.match(result.content[0].text, /Unknown tool/);
    }
  });
  for (const tool of tools) {
    const { name } = tool;
    if (profile === 'wave' && !wave.includes(name) && !WIDGETS[name]) continue;
    if (payload === 'full' && !WIDGETS[name]) continue;
    if (profile === 'wave' && WIDGETS[name]) {
      assert.deepEqual(tool.outputSchema.required, ['plainText']);
      assert.equal(tool.outputSchema.properties.plainText.type, 'string');
    } else {
      assert.equal(tool.outputSchema, undefined, name);
    }
    const check = contract(tool);
    test(name + ' result and tampered copies', async () => {
      assert.ok(validator(tool.inputSchema)(examples[name]).valid);
      const result = await call(name, examples[name]);
      outcome(result, false);
      check(result);
      const reject = mutate => {
        const copy = structuredClone(result);
        mutate(copy);
        assert.throws(() => check(copy));
      };
      reject(r => { r.content[0].type = 'invalid'; });
      reject(r => { r.content[0].text = ' '; });
      reject(r => { r.content[0].text += '\n    at handler (file.js:12:4)'; });
      reject(r => { r._meta = { debug: 'TypeError: bad input' }; });
      if (result.structuredContent || result._meta?.helixResults) {
        reject(r => { r.content[0].text = 'Different answer'; });
      }
      if (tool.outputSchema) {
        reject(r => { delete r.structuredContent.plainText; });
        reject(r => { r.structuredContent.plainText = 3; });
        reject(r => { r.structuredContent.plainText = 'Stale'; });
        reject(r => { (r._meta ?? r.structuredContent).sections = []; });
        if (name === 'handcrafted_voice_check') {
          reject(r => { (r._meta ?? r.structuredContent).report.data.before.stats.words = 123456; });
        }
      } else if (name === 'customer_result_to_content') {
        reject(r => { r.structuredContent.assets[0].text = 'Altered'; r._meta.helixResults.chain = r.structuredContent; });
        reject(r => { r._meta.helixResults.chain = {}; });
      } else if (wave.includes(name)) {
        reject(r => { r.structuredContent.issues.push('New issue'); });
      } else {
        reject(r => { r.structuredContent = { stale: true }; });
      }
    });
    if (pastes[name]) test(name + ' pasted alternative', async () => {
      const result = await call(name, pastes[name]);
      outcome(result, false);
      check(result);
      assert.equal(result.structuredContent.inputMode, 'pasted text');
    });
    parameters(tool, call, check);
  }
  return { client, tools, call };
}
