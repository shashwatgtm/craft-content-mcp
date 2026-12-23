import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { rpc } from './helpers/field-evals.mjs';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const root = 'https://gtmhelix.com/tools/craft-content/';

test('discovery points to the eleven canonical pages and the connector keeps connect and MCP', async () => {
  const inventory = await rpc('tools/list');
  assert.deepEqual(inventory, JSON.parse(read('docs/live-tools-list-20261212.json')).result);
  const { tools } = inventory;
  assert.equal(tools.length, 9);
  const connect = read('public/connect/index.html').match(/<link rel="canonical" href="([^"]+)"/)[1];
  const origin = new URL(connect).origin;
  const pages = ['', 'docs/', ...tools.map(tool => tool.name.replaceAll('_', '-') + '/')];
  const locations = [...read('public/sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
  assert.deepEqual(locations.sort(), [connect, ...pages.map(page => root + page)].sort());
  const redirects = read('public/_redirects').split(/\r?\n/).map(line => line.split(/\s+/));
  for (const page of pages) {
    const from = origin + '/' + (page && page !== 'docs/' ? 'tools/' : '') + page;
    const [, target, status] = redirects.find(([url]) => url === from);
    assert.equal(target, root + page);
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

test('customer result links point directly to their destination without a 301', () => {
  const html = read('public/tools/customer-result-to-content/index.html');
  const redirects = new Set(read('public/_redirects').split(/\r?\n/)
    .filter(line => /\s301!?$/.test(line)).map(line => line.split(/\s+/)[0]));
  const links = [...html.matchAll(/href="([^"]+)"/g)].filter(([,href]) => !href.startsWith('#')).map(([,href]) =>
    new URL(href, 'https://craft-content.gtmhelix.com/tools/customer-result-to-content/').href.split('#')[0]);
  assert.ok(links.length);
  assert.ok(html.includes('property="og:url" content="' + root + 'customer-result-to-content/"'));
  assert.doesNotMatch(html, /https:\/\/craft-content\.gtmhelix\.com\/tools\/customer-result-to-content\/(?=["#])/);
  assert.deepEqual(links.filter(url => redirects.has(url)), []);
});
