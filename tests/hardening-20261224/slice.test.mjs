import assert from 'node:assert/strict';
import test from 'node:test';
import { compare } from './snapshots.mjs';
import { connect } from './matrix.mjs';
import { examples } from './fixtures.mjs';
import { contract } from './contracts.mjs';

const { tools, client, call } = await connect('slice');
test('Slice exposes the nine current names and only the two shared resources', async () => {
  assert.deepEqual(tools.map(t => t.name).sort(), [
    'case_study_generator', 'content_repurposer', 'craft_content_improver', 'customer_result_to_content',
    'newsletter_builder', 'sales_enablement_content', 'testimonial_capture', 'thought_leadership_series', 'webinar_script',
  ]);
  const { resources } = await client.listResources();
  assert.deepEqual(resources.map(r => r.uri).sort(), ['ui://helix/results/chains/v1.html', 'ui://helix/results/v1.html']);
  assert.deepEqual(tools.filter(t => t._meta?.ui).map(t => t.name).sort(), ['content_repurposer', 'customer_result_to_content']);
});

test('craft_content_improver slice returns the same text without a panel', async () => {
  const tool = tools.find(t => t.name === 'craft_content_improver');
  const result = await call(tool.name, examples[tool.name]);
  assert.ok(!result.isError);
  contract(tool)(result);
  assert.equal(result._meta, undefined);
  compare(tool.name + '.text.normal', result.content[0].text);
});
