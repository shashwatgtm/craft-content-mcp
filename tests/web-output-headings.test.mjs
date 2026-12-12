import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import { setImmediate } from 'node:timers/promises';
import { runInNewContext } from 'node:vm';
import { parseHTML } from 'linkedom';
import { answerText, call, fixture } from './helpers/field-evals.mjs';

const publicDir = new URL('../public/', import.meta.url);
const app = readFileSync(new URL('assets/app.js', publicDir), 'utf8');

test('all report pages share one version of the renderer', () => {
  const version = createHash('sha256').update(app).digest('hex').slice(0, 10);
  const pages = readdirSync(publicDir, { recursive: true }).filter(file => file.endsWith('.html'));
  let references = 0;
  for (const page of pages) {
    const { document } = parseHTML(readFileSync(new URL(page, publicDir), 'utf8'));
    const scripts = [...document.querySelectorAll('script[src]')].map(el => el.getAttribute('src'))
      .filter(url => url.includes('/assets/app.js'));
    if (document.querySelector('form.hx-form')) assert.ok(scripts.length, page);
    if (!scripts.length) continue;
    assert.deepEqual(scripts, ['/assets/app.js?v=' + version], page);
    references++;
  }
  assert.equal(references, 15);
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

test('the saved web examples also have sequential heading levels', () => {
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
