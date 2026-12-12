import { inventory as reviewed } from './helpers/inventory-20261212.mjs';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { answerText, call, rpc } from './helpers/field-evals.mjs';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const manifest = JSON.parse(read('server.json'));

test('discovery points to the eleven canonical pages and the connector keeps connect and MCP', async () => {
  const inventory = await rpc('tools/list');
  assert.deepEqual(inventory, reviewed);
  const { tools } = inventory;
  assert.equal(tools.length, 9);
  const connect = read('public/connect/index.html').match(/<link rel="canonical" href="([^"]+)"/)[1];
  const origin = new URL(connect).origin;
  assert.deepEqual(manifest.remotes, [{ type: 'streamable-http', url: origin + '/mcp' }]);
  const pages = ['', 'docs/', ...tools.map(tool => tool.name.replaceAll('_', '-') + '/')];
  const locations = [...read('public/sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
  assert.deepEqual(locations.sort(), [connect, ...pages.map(page => manifest.websiteUrl + page)].sort());
  const redirects = read('public/_redirects').split(/\r?\n/).map(line => line.split(/\s+/));
  for (const page of pages) {
    const from = origin + '/' + (page && page !== 'docs/' ? 'tools/' : '') + page;
    const [, target, status] = redirects.find(([url]) => url === from);
    assert.equal(target, manifest.websiteUrl + page);
    assert.equal(status, '301!');
  }
});

test('the example labels the writer and their view and holds the drafts without evidence', () => {
  const example = read('public/tools/customer-result-to-content/index.html').split('id="worked-example"')[1].split('</section>')[0];
  assert.match(example, /fictional inputs/);
  assert.match(example, /Who is writing/);
  assert.match(example, /Your view/);
  assert.doesNotMatch(example, /Buyer (?:role|view)/i);
  assert.match(example, /Hold the draft/);
});

test('the repurposer and improver share one resource and show the exact text of each answer', async () => {
  const { tools } = await rpc('tools/list');
  const uri = tools.find(tool => tool.name === 'content_repurposer')._meta.ui.resourceUri;
  assert.equal((await rpc('resources/list')).resources.filter(r => r.uri === uri).length, 1);
  const content = 'Manual review delays the close. The team checks every invoice before issuing payment.';
  for (const [name, args] of [
    ['craft_content_improver', { content, content_type: 'blog_post' }],
    ['content_repurposer', { source_content: content, source_type: 'blog_post' }],
  ]) {
    const { _meta } = tools.find(tool => tool.name === name);
    assert.equal(_meta.ui.resourceUri, uri);
    assert.equal(_meta['openai/outputTemplate'], uri);
    const response = await call(name, args);
    assert.ok(!response.isError);
    assert.equal(response._meta.helixResults.tool, name);
    assert.equal(response._meta.helixResults.text, answerText(response));
  }
});

async function cards(source_content) {
  const result = await call('content_repurposer', { source_content, source_type: 'blog_post', target_formats: 'quote_cards' });
  assert.ok(!result.isError);
  return answerText(result).split('### Quote Cards')[1].split('## Source Notes')[0];
}

const words = 'We reviewed every ledger entry before the meeting.';
for (const [kind, source] of [
  ['narration', words],
  ['anonymous words', '"' + words + '"'],
  ['a paraphrase', 'Customer quote: ' + words],
  ['a title', 'Customer quote from Team Lead: "' + words + '"'],
  ['a partner label', 'Partner quote from Given Family: "' + words + '"'],
  ['a partner attribution', 'Given Family said, "' + words + '" (partner statement)'],
  ['a quote with a number and no speaker', '“The customer pilot took 3 hours instead of 4.”'],
]) {
  test(kind + ' cannot be presented as a quote or a measured result', async () => {
    assert.doesNotMatch(await cards(source), /\*\*(?:Quote|Stat) Card \d/);
  });
}

for (const [kind, source] of [
  ['a named quote label', 'Proof: Customer quote from Given Family: "' + words + '"'],
  ['a comma after the speech verb', 'Proof: Given Family said, “' + words + '”'],
  ['a speaker with a title', 'Given Family, Director of Finance, said, “' + words + '”'],
  ['an attribution after the quote', '“' + words + '” said Given Family'],
]) {
  test(kind + ' keeps the exact words and the speaker', async () => {
    const result = await cards(source);
    assert.equal(result.match(/\*\*Quote Card \d/g)?.length, 1);
    assert.ok(result.includes('> "' + words + '"'));
    assert.match(result, /> Given Family/);
    assert.doesNotMatch(result, /\*\*Stat Card \d/);
  });
}

test('a separate measurement caveat travels with a statistical card', async () => {
  const result = await cards('A regional fleet pilot reduced route adjustment time from four to three hours across ten dispatch days in October. Cash savings were not measured.');
  assert.match(result, /\*\*Stat Card 1/);
  assert.match(result, /Source limit: Cash savings were not measured\./);
  assert.doesNotMatch(result, /\*\*Quote Card \d/);
});
