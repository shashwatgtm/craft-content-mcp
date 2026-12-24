import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync, writeFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { parseHTML } from 'linkedom';
import { examples } from './fixtures.mjs';
import { contract } from './contracts.mjs';

const helix = 'ui://helix/results/v1.html';
const chain = 'ui://helix/results/chains/v1.html';
const wave = name => 'ui://helix-wave3-BUILD/' + name + '.html';
const normalizeUri = uri => uri?.replace(/wave3-[0-9a-f]{12}\//, 'wave3-BUILD/');

function render(html, result, isWave) {
  const { document, window } = parseHTML(html);
  const host = {
    openai: { toolOutput: result.structuredContent, toolResponseMetadata: result._meta },
    addEventListener: window.addEventListener.bind(window),
  };
  host.parent = host;
  const script = document.querySelector('script');
  runInNewContext(script.textContent, { window: host, document, setTimeout, clearTimeout }, { timeout: 3000 });
  script.remove();
  const panel = document.querySelector(isWave ? '#sections' : '#result');
  assert.ok(panel.textContent.trim().length > 50);
  assert.equal(panel.querySelector('img,script,iframe,object,embed'), null);
  const full = document.querySelector('#full');
  assert.ok(full.textContent.trim().length > 50);
  if (!isWave) assert.equal(full.textContent, result.content[0].text);
  // Preserve all markup, including collapsed panels. Keep stable element IDs.
  // The static font licence is unrelated to tool output.
  for (const el of document.querySelectorAll('details')) {
    if (el.querySelector('summary')?.textContent === 'Font notices') el.remove();
  }
  return document.body.innerHTML.replaceAll('><', '>\n<');
}

export function compare(id, rendered) {
  const file = new URL('./snapshots/' + id + '.snap', import.meta.url);
  // All evidence dates are fixed fixture values. Normalize machine timestamps and UUIDs only.
  const normalized = rendered.replace(/[ \t]+$/gm, '').replace(/\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?Z/g, 'TIMESTAMP')
    .replace(/\b[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}\b/gi, 'UUID') + '\n';
  if (process.env.CRAFT_WRITE_SNAPSHOTS === '1') writeFileSync(file, normalized);
  const expected = readFileSync(file, 'utf8');
  const match = actual => assert.equal(actual, expected);
  match(normalized);
  assert.throws(() => match(normalized + 'unexpected panel'), assert.AssertionError);
}

export async function snapshots({ client, tools, call }, profile) {
  const panels = {
    content_repurposer: helix,
    customer_result_to_content: chain,
    craft_content_improver: profile === 'wave' ? wave('craft_content_improver') : helix,
  };
  if (profile === 'wave') panels.handcrafted_voice_check = wave('handcrafted_voice_check');
  test('Exact tool templates and readable resources', async () => {
    const { resources } = await client.listResources();
    const expected = [...new Set(Object.values(panels))].sort();
    assert.deepEqual(resources.map(r => normalizeUri(r.uri)).sort(), expected);
    for (const tool of tools) {
      assert.equal(normalizeUri(tool._meta?.ui?.resourceUri), panels[tool.name]);
      assert.equal(tool._meta?.['openai/outputTemplate'], tool._meta?.ui?.resourceUri);
    }
  });
  for (const tool of tools) {
    const { name } = tool;
    const uri = panels[name];
    const isWave = uri?.startsWith('ui://helix-wave3');
    if (profile === 'wave' && !isWave && !['launch_copy_check', 'newsletter_source_check'].includes(name)) continue;
    const cases = { normal: examples[name] };
    if (uri === chain) {
      cases.published = { ...examples[name], story_published: true };
      cases.held = { ...examples[name], approval: { status: 'none' } };
      cases.fail = { ...examples[name], buyer_view: 'Review the queue after 814 days.' };
    }
    if (name === 'handcrafted_voice_check') cases.flags = { draft: 'We leverage robust solutions for every review.' };
    if (name === 'case_study_generator') cases.discovery = { ...examples[name], mode: 'discovery' };
    for (const [kind, args] of Object.entries(cases)) {
      test(name + ' ' + kind + ' renderer', async () => {
        const result = await call(name, args);
        assert.ok(!result.isError);
        contract(tool)(result);
        if (uri === chain) assert.equal(result.structuredContent.status, ['normal', 'published'].includes(kind) ? 'pass' : kind);
        let rendered = result.content[0].text;
        if (uri) {
          const { contents } = await client.readResource({ uri: tool._meta.ui.resourceUri });
          assert.equal(contents.length, 1);
          assert.equal(contents[0].mimeType, 'text/html;profile=mcp-app');
          rendered = render(contents[0].text, result, isWave);
        }
        compare([name, isWave ? 'wave' : uri ? 'helix' : 'text', kind].join('.'), rendered);
      });
    }
  }
}
