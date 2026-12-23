import {BUILD_PROFILE} from '../dist/build-profile.js';
import test from 'node:test';import assert from 'node:assert/strict';import {parseSections,splitRow,widgetPayload} from '../dist/widget-model.js';import {WIDGET_HTML} from '../dist/widget-document.js';import {WIDGETS} from '../dist/widget-registry.js';
import { LEGACY_PANEL_ADDRESSES } from '../dist/legacy-panel-addresses.js';
const CHAIN_URI = 'ui://helix/results/chains/v1.html';
const HELIX_RESULTS_URI='ui://helix/results/v1.html';
import {Client} from '@modelcontextprotocol/sdk/client/index.js';import {InMemoryTransport} from '@modelcontextprotocol/sdk/inMemory.js';
const entry=process.env.WAVE_SERVER_ENTRY||'server';const mod=await import(`../dist/${entry}.js`);const createServer=mod.createServer??mod.default?.createServer;
test('presentation parser retains text, tables, empty values and escaped pipes without recalculating',()=>{const text='# Review\nEvidence incomplete\n\n| Measure | Value |\n| --- | --- |\n| Retention | 40% |\n| Unknown | |\n| A\\|B | not supplied |\n';const p=widgetPayload('test','Test result',text);assert.equal(p.plainText,text);assert.equal(p.sections[0].tables[0].rows[0][1],'40%');assert.equal(p.sections[0].tables[0].rows[1][1],'');assert.deepEqual(splitRow('| A\\|B | C |'),['A\\|B','C']);assert.doesNotMatch(JSON.stringify(p),/healthy|recommended|probability/);});
test('weak and hostile source results remain data with a visible complete fallback',()=>{const text='## Missing facts\nNo baseline supplied. <script>alert(1)</script>\n';const p=widgetPayload('x','Result',text);assert.equal(p.plainText,text);assert.match(p.sections[0].body,/<script>/);assert.doesNotMatch(WIDGET_HTML,/innerHTML|eval\(|localStorage|sessionStorage|document\.cookie|fetch\(/);assert.match(WIDGET_HTML,/textContent/);assert.match(WIDGET_HTML,/event\.source\s*!==\s*window\.parent/);assert.match(WIDGET_HTML,/ui\/notifications\/tool-result/);assert.match(WIDGET_HTML,/ui\/initialize/);assert.match(WIDGET_HTML,/word-break:\s*normal/);});
async function withClient(run) {
  const server = createServer();
  const client = new Client({name: 'wave-widget-test', version: 'test'});
  const [a,b] = InMemoryTransport.createLinkedPair();
  await Promise.all([server.connect(a), client.connect(b)]);
  try { await run(client); }
  finally { await client.close(); await server.close(); }
}

const waveUris = {
  handcrafted_voice_check: 'ui://helix/handcrafted_voice_check/v1.html',
  craft_content_improver: 'ui://helix/craft_content_improver/v1.html',
};

test('metadata and resources over local MCP preserve names and input schemas', () => withClient(async client => {
  const {tools} = await client.listTools();
  const expected = new Map([
    ['content_repurposer', HELIX_RESULTS_URI],
    ['customer_result_to_content', CHAIN_URI],
  ]);
  if (BUILD_PROFILE.profile === 'wave') {
    for (const [name, uri] of Object.entries(waveUris)) expected.set(name, uri);
  } else {
    assert.equal(tools.length, 9);
    assert.ok(!tools.some(t => t.name === 'handcrafted_voice_check'));
    if (BUILD_PROFILE.profile === 'current') expected.set('craft_content_improver', HELIX_RESULTS_URI);
  }
  for (const name of expected.keys()) assert.ok(tools.some(t => t.name === name), name);
  for (const {name, _meta} of tools) {
    assert.equal(_meta?.ui?.resourceUri, expected.get(name), name);
    assert.equal(_meta?.['openai/outputTemplate'], expected.get(name), name);
  }
  const {resources} = await client.listResources();
  assert.deepEqual(resources.map(r => r.uri).sort(), [...new Set(expected.values())].sort());
  for (const {uri} of resources) {
    const {contents: [panel]} = await client.readResource({uri});
    assert.equal(panel.uri, uri);
    assert.equal(panel.mimeType, 'text/html;profile=mcp-app');
    assert.ok(panel.text.trim());
  }
}));

test('fixed wave panels and cached aliases stay readable on every profile', () => withClient(async client => {
  assert.deepEqual(Object.keys(WIDGETS).sort(), Object.keys(waveUris).sort());
  assert.ok(LEGACY_PANEL_ADDRESSES.length >= 8);
  assert.equal(new Set(LEGACY_PANEL_ADDRESSES.map(a => a.uri)).size, LEGACY_PANEL_ADDRESSES.length);
  for (const [name, uri] of Object.entries(waveUris)) {
    const {contents: [fixed]} = await client.readResource({uri});
    assert.equal(fixed.uri, uri);
    assert.equal(fixed.mimeType, 'text/html;profile=mcp-app');
    assert.equal(fixed.text, WIDGET_HTML);
    assert.deepEqual(fixed._meta.ui.csp, {connectDomains: [], resourceDomains: []});
    assert.ok(fixed._meta['openai/widgetDescription'].startsWith(WIDGETS[name]));
    const aliases = LEGACY_PANEL_ADDRESSES.filter(a => a.name === name).map(a => a.uri);
    assert.ok(aliases.length >= 4);
    // A local build whose hash was never checked into Git.
    aliases.push(`ui://helix-wave3-0123456789ab/${name}.html`);
    for (const alias of aliases) {
      const {contents} = await client.readResource({uri: alias});
      assert.deepEqual(contents, [{...fixed, uri: alias}], alias);
    }
  }
  for (const uri of [
    'ui://helix-wave2/unknown.html',
    'ui://helix-wave3-0123456789ab/unknown.html',
    'ui://helix-wave3-bad/craft_content_improver.html',
    'ui://helix-wave3-0123456789ab/handcrafted_voice_check.html?extra',
    'ui://helix/unknown/v1.html',
  ]) await assert.rejects(client.readResource({uri}), {code: -32602});
}));

import {createHash} from 'node:crypto';
test('embedded script and style match their declared CSP hashes',()=>{for(const tag of ['script','style']){const body=WIDGET_HTML.match(new RegExp('<'+tag+'>([\\s\\S]*?)</'+tag+'>'))?.[1];assert.ok(body);const digest=createHash('sha256').update(body).digest('base64');assert.ok(WIDGET_HTML.includes(tag+"-src 'sha256-"+digest+"'"));}assert.match(WIDGET_HTML,/connect-src 'none'/);assert.match(WIDGET_HTML,/SIL OPEN FONT LICENSE/);});
