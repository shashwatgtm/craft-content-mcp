import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import { setImmediate } from 'node:timers/promises';
import { runInNewContext } from 'node:vm';
import { parseHTML } from 'linkedom';
import { answerText, call, fixture } from './helpers/field-evals.mjs';

const publicDir = new URL('../public/', import.meta.url);
const rendererPaths = ['/assets/app.js', '/tools/craft-content/assets/app.js'];
const routes = readFileSync(new URL('_redirects', publicDir), 'utf8').split('\n')
  .map(line => line.trim()).filter(line => line && !line.startsWith('#')).map(line => line.split(/\s+/));

function pageRenderer(page) {
  const { document } = parseHTML(readFileSync(new URL(page, publicDir), 'utf8'));
  return [...document.querySelectorAll('script[src]')]
    .map(script => new URL(script.getAttribute('src'), 'https://craft-content.gtmhelix.com'))
    .find(url => rendererPaths.includes(url.pathname));
}

function connectorAsset(pathname) {
  const rewrite = routes.find(([from, , status]) => from === pathname && status === '200');
  return readFileSync(new URL((rewrite?.[1] ?? pathname).slice(1), publicDir), 'utf8');
}

const app = connectorAsset(pageRenderer('tools/newsletter-builder/index.html').pathname);

test('every page using the report renderer loads the version in the connector tree', () => {
  const assets = new Set();
  for (const file of readdirSync(publicDir, { recursive: true }).filter(file => file.endsWith('.html'))) {
    const script = pageRenderer(file);
    if (!script) continue;
    const content = connectorAsset(script.pathname);
    assert.equal(script.origin, 'https://craft-content.gtmhelix.com', file);
    assert.equal(script.searchParams.get('v'), createHash('sha256').update(content).digest('hex').slice(0, 10), file);
    assert.equal(content, app, file);
    assets.add(script.pathname);
  }
  assert.deepEqual(assets, new Set(rendererPaths));
});

async function renderAnswer(text) {
  const { document, window } = parseHTML(`
    <form class="hx-form" action="/api/tools/newsletter_builder"><button type="submit">Run</button></form>
    <section id="result" hidden><h3>Newsletter Builder: your result</h3><div data-result></div></section>
  `);
  document.getElementById('result').scrollIntoView = () => {};
  const fetch = async () => ({ json: async () => ({ ok: true, text }) });
  runInNewContext(app, { document, window: { fetch, addEventListener() {} }, fetch,
    location: { search: '', hash: '' }, CustomEvent: window.CustomEvent });
  document.querySelector('form').dispatchEvent(new window.Event('submit', { cancelable: true }));
  await setImmediate();
  return document.querySelector('[data-result]');
}

test('the web form renders the newsletter issue sections one level below the draft title', async () => {
  const { args } = fixture('round5-reader-cases.json').find(sample => sample.tool === 'newsletter_builder');
  const result = await call('newsletter_builder', args);
  const body = await renderAnswer(answerText(result));
  const headings = [...body.querySelectorAll('h4, h5, h6')];
  assert.equal(headings[0].textContent, 'Newsletter issue draft');
  assert.equal(headings[0].localName, 'h4');
  assert.match(headings[1].textContent, /^1\. /);
  assert.equal(headings[1].localName, 'h5');
});

test('the shared renderer preserves sibling headings and dedents after skipped source levels', async () => {
  const body = await renderAnswer([
    '## First title', '#### First section', '#### Sibling', '###### Detail', '### New section',
    '```md', '# In code', '```', '###### New detail', '## Second title', '### Ordinary child',
  ].join('\n'));
  const headings = [...body.querySelectorAll('h1, h2, h3, h4, h5, h6')];
  assert.deepEqual(headings.map(heading => [heading.localName, heading.textContent]), [
    ['h4', 'First title'], ['h5', 'First section'], ['h5', 'Sibling'], ['h6', 'Detail'],
    ['h5', 'New section'], ['h6', 'New detail'], ['h4', 'Second title'], ['h5', 'Ordinary child'],
  ]);
  assert.equal(body.querySelector('pre code').textContent, '# In code');
});

test('the checked-in web examples also have sequential heading levels', () => {
  for (const { tool } of fixture('round5-reader-cases.json')) {
    const page = new URL(`../public/tools/${tool.replaceAll('_', '-')}/index.html`, import.meta.url);
    const { document } = parseHTML(readFileSync(page, 'utf8'));
    const headings = document.querySelectorAll('.hxr-example .hxr-body :is(h4, h5, h6)');
    assert.ok(headings.length, tool);
    let previous = 3;
    for (const heading of headings) {
      const level = Number(heading.localName[1]);
      assert.ok(level <= previous + 1, `${tool} skips to ${heading.localName} at ${heading.textContent}`);
      previous = level;
    }
  }
});
