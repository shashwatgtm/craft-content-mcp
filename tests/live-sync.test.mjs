import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { generateContentRepurposer } from '../dist/content-repurposer.js';
import handler from '../netlify/functions/mcp.mjs';

const read = p => readFileSync(new URL(p, import.meta.url), 'utf8');
const live = JSON.parse(read('../docs/live-tools-list-20261212.json')).result;
async function rpc(method, params = {}) {
  const response = await handler(new Request('https://local.invalid/mcp', {
    method: 'POST',
    headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream' },
    body: JSON.stringify({jsonrpc: '2.0', id: 1, method, params}),
  }));
  assert.equal(response.status, 200);
  const message = await response.json();
  assert.equal(message.error, undefined);
  return message.result;
}

test('all nine tool definitions and result view links match the December inventory', async () => {
  assert.equal(live.tools.length, 9);
  assert.deepEqual(await rpc('tools/list'), live);
});

test('the improver view projects the exact answer and the shared resource is listed once', async () => {
  const name = 'craft_content_improver';
  const row = JSON.parse(read('./fixtures/round5-reader-cases.json')).find(t => t.tool === name);
  const response = await rpc('tools/call', {name, arguments: row.args});
  assert.ok(!response.isError);
  assert.equal(response._meta.helixResults.tool, name);
  assert.equal(response._meta.helixResults.text, response.content.map(c => c.text).join('\n'));
  const uri = live.tools.find(t => t.name === name)._meta.ui.resourceUri;
  assert.equal((await rpc('resources/list')).resources.filter(r => r.uri === uri).length, 1);
});

test('the sitemap lists eleven canonical pages and keeps connect on the connector host', () => {
  const locations = [...read('../public/sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
  assert.equal(new Set(locations).size, 12);
  assert.equal(locations.length, 12);
  const manifest = JSON.parse(read('../server.json'));
  assert.equal(locations.filter(url => url.startsWith(manifest.websiteUrl)).length, 11);
  assert.ok(locations.includes('https://craft-content.gtmhelix.com/connect/'));
  assert.deepEqual(manifest.remotes, [{type: 'streamable-http', url: 'https://craft-content.gtmhelix.com/mcp'}]);
});

test('the public example identifies the writer and the seller perspective', () => {
  const page = read('../public/tools/customer-result-to-content/index.html');
  assert.match(page, /Who is writing/);
  assert.match(page, /Your view/);
  assert.doesNotMatch(page, /Buyer (?:role|view)/i);
});

function cards(source_content) {
  return generateContentRepurposer({source_content, source_type: 'blog_post', target_formats: 'quote_cards'})
    .split('### Quote Cards')[1].split('## Source Notes')[0];
}
const words = 'We reviewed every entry in the ledger before the meeting.';
for (const source of [words, '"'+words+'"', 'Customer quote: '+words, 'Customer quote from Team Lead: "'+words+'"', 'Partner quote from Alex Vale: "'+words+'"']) {
  test('an anonymous, paraphrased or partner line cannot become a quote card: '+source.slice(0,24), () => {
    assert.doesNotMatch(cards(source), /\*\*Quote Card \d/);
  });
}
for (const source of ['Proof: Customer quote from Alex Vale: "'+words+'"', 'Alex Vale, Director at Example, said, “'+words+'”']) {
  test('an attributed direct quotation keeps the exact words and speaker: '+source.slice(0,24), () => {
    const result = cards(source);
    assert.match(result, /\*\*Quote Card 1/);
    assert.ok(result.includes('"'+words+'"'));
    assert.ok(result.includes('Alex Vale'));
  });
}

test('a separate measurement caveat travels with the statistical card', () => {
  const result = cards('A regional fleet pilot reduced route adjustment time from four to three hours across ten dispatch days in October. Cash savings were not measured.');
  assert.match(result, /\*\*Stat Card 1/);
  assert.match(result, /Cash savings were not measured/);
  assert.doesNotMatch(result, /\*\*Quote Card 1/);
});
