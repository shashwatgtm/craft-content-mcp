// Helix results view: additive metadata only. The tool contract and the answer text stay as they were.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { parseHTML } from 'linkedom';
import { BUILD_PROFILE } from '../dist/build-profile.js';
import { WIDGET_ORIGIN } from '../dist/widget-origin.js';

const TOOL = 'content_repurposer';
const IMPROVER = 'craft_content_improver';
const URI = 'ui://helix/results/v1.html';
const RESULT_TOOLS = BUILD_PROFILE.profile === 'current' ? [TOOL, IMPROVER] : [TOOL];
const ARGS = {"source_content":"How a spend management platform for mid market finance teams cut weekly manual work. Teams that adopted the workflow reported fewer handoffs and faster review cycles. The approach has three steps: map the current process, remove duplicate approvals, and measure cycle time every week. A sample team saw review time fall from five days to two days over one quarter, based on its own internal tracking. The lesson is simple: fix the process first, then automate the steps that remain.","source_type":"webinar_transcript","target_formats":"linkedin_post, email, quote_cards","brand_voice":"friendly","key_message":"Fix the process first, then automate","your_sector":"fintech"};
const BAD = {"source_content":"Short sample text","source_type":"not_a_type"};
const liveTools = JSON.parse(readFileSync(new URL('../docs/live-tools-list-20261201.json', import.meta.url), 'utf8')).result.tools;
const { default: handler } = await import(new URL('../netlify/functions/mcp.mjs', import.meta.url));
let id = 0;
async function rpc(method, params = {}) {
  const response = await handler(new Request('https://local.invalid/mcp', { method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream' }, body: JSON.stringify({ jsonrpc: '2.0', id: ++id, method, params }) }));
  const message = await response.json();
  assert.ok(!message.error, JSON.stringify(message.error));
  return message.result;
}
const text = (result) => result.content.filter((c) => c.type === 'text').map((c) => c.text).join('\n');

test('tool names, descriptions and input schemas equal the pinned production contract; only result tools gain this view', async () => {
  const inventory = await rpc('tools/list');
  const tools = inventory.tools.filter(t => liveTools.some(({ name }) => name === t.name));
  assert.deepEqual(tools.map((t) => [t.name, t.description, t.inputSchema]), liveTools.map((t) => [t.name, t.description, t.inputSchema]));
  for (const tool of tools) {
    if (RESULT_TOOLS.includes(tool.name)) assert.deepEqual(tool._meta, { ...(liveTools.find((t) => t.name === tool.name)._meta ?? {}), ui: { resourceUri: URI }, 'openai/outputTemplate': URI });
    else assert.notEqual(tool._meta?.ui?.resourceUri, URI);
  }
});

test('the view resource is listed once with Helix host metadata and a strict CSP whose hashes match the inline code', async () => {
  const { resources } = await rpc('resources/list');
  const listed = resources.filter((r) => r.uri === URI);
  assert.equal(listed.length, 1);
  assert.equal(listed[0].name, 'helix-results');
  const domain = BUILD_PROFILE.domainEnabled && WIDGET_ORIGIN ? WIDGET_ORIGIN : undefined;
  const meta = {
    ui: { prefersBorder: true, ...(domain ? { domain } : {}), csp: { connectDomains: [], resourceDomains: [], frameDomains: [] } },
    'openai/widgetDescription': 'Helix results view: the complete server answer in sections, with a copy control. It calculates nothing.',
    'openai/widgetPrefersBorder': true,
    ...(domain ? { 'openai/widgetDomain': domain } : {}),
    'openai/widgetCSP': { connect_domains: [], resource_domains: [], frame_domains: [] },
    'openai/ui': { availableDisplayModes: ['inline', 'fullscreen'] },
  };
  assert.deepEqual(listed[0]._meta, meta);
  const { contents } = await rpc('resources/read', { uri: URI });
  assert.equal(contents.length, 1);
  assert.equal(contents[0].mimeType, 'text/html;profile=mcp-app');
  assert.deepEqual(contents[0]._meta, meta);
  const html = contents[0].text;
  assert.doesNotMatch(html, /lane.?f|draft/i);
  const hash = (s) => createHash('sha256').update(s, 'utf8').digest('base64');
  const script = /<script>([\s\S]*)<\/script>/.exec(html)[1], style = /<style>([\s\S]*?)<\/style>/.exec(html)[1];
  assert.match(html, new RegExp(`default-src 'none'; script-src 'sha256-${hash(script).replace(/[+/]/g, '\\$&')}'; style-src 'sha256-${hash(style).replace(/[+/]/g, '\\$&')}'`));
});

test('a successful answer keeps its text and gains a deterministic view that carries the text once', async () => {
  const first = await rpc('tools/call', { name: TOOL, arguments: ARGS });
  const second = await rpc('tools/call', { name: TOOL, arguments: ARGS });
  assert.ok(!first.isError);
  assert.deepEqual(Object.keys(first._meta), ['helixResults']);
  assert.equal(first._meta.helixResults.text, text(first));
  assert.equal(first._meta.helixResults.tool, TOOL);
  assert.equal(first._meta.helixResults.sections, undefined);
  assert.equal(JSON.stringify(first), JSON.stringify(second));
});

test('an input error answer carries no view', async () => {
  const result = await rpc('tools/call', { name: TOOL, arguments: BAD });
  assert.equal(result.isError, true);
  assert.equal(result._meta?.helixResults, undefined);
});

test('CRAFT Content Improver shows the completed server review without inputs', { skip: BUILD_PROFILE.profile !== 'current' }, async () => {
  const { tools } = await rpc('tools/list');
  const tool = tools.find(({ name }) => name === IMPROVER);
  const response = await rpc('tools/call', {
    name: IMPROVER,
    arguments: { content: 'Manual invoice review delays close. Finance teams can review exceptions together once per week.', content_type: 'blog_post' },
  });
  assert.equal(response.isError, undefined);
  assert.deepEqual(response._meta?.helixResults, { version: 2, tool: IMPROVER, title: tool.title, text: text(response) });
  const { contents: [{ text: html }] } = await rpc('resources/read', { uri: tool._meta.ui.resourceUri });
  const { document, window } = parseHTML(html);
  const parent = { postMessage() {} };
  const script = document.querySelector('script').textContent;
  runInNewContext(script, {
    document,
    window: {
      parent,
      openai: { toolResponseMetadata: response._meta },
      addEventListener: window.addEventListener.bind(window),
    },
  });
  assert.equal(document.querySelector('h1').textContent, tool.title);
  assert.equal(document.getElementById('full').textContent, text(response));
  assert.ok(document.querySelector('#result section p')?.textContent);
  assert.equal(document.querySelector('#result input, #result select, form'), null);
  assert.equal(document.getElementById('role-controls').hidden, true);
  assert.equal(document.getElementById('controls').hidden, false);

  const error = await rpc('tools/call', { name: IMPROVER, arguments: { content_type: 'blog_post' } });
  assert.equal(error.isError, true);
  assert.equal(error._meta?.helixResults, undefined);
});
