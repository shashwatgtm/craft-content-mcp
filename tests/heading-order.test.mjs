// T27 (9 Dec 2026): heading levels on served pages must never skip (h2 to h4, h4 to h6). A skip breaks the outline
// that screen readers and the browser build from the page. Checks every HTML page under public/, and the answer
// renderer in public/assets/app.js, both on its own and with a rendered answer placed in each tool page.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { parseHTML } from 'linkedom';

const PUBLIC = fileURLToPath(new URL('../public/', import.meta.url));

function htmlPages(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return htmlPages(p);
    return e.name.endsWith('.html') ? [p] : [];
  }).sort();
}

function outline(document) {
  return [...document.querySelectorAll('h1, h2, h3, h4, h5, h6')].map((h) => ({
    level: Number(h.tagName[1]),
    text: h.textContent.replace(/\s+/g, ' ').trim().slice(0, 70),
  }));
}

function skips(headings) {
  const out = [];
  headings.forEach((h, i) => {
    if (i > 0 && h.level > headings[i - 1].level + 1) {
      out.push(`h${headings[i - 1].level} "${headings[i - 1].text}" then h${h.level} "${h.text}"`);
    }
  });
  return out;
}

// The renderer lives inside the app.js closure; take its helper functions out by name and run them on their own.
function loadMarkdown() {
  const src = fs.readFileSync(path.join(PUBLIC, 'assets/app.js'), 'utf8');
  const start = src.indexOf('  function esc(');
  const end = src.indexOf('  function collect(');
  assert.ok(start > 0 && end > start, 'app.js still holds esc() before collect()');
  const ctx = {};
  vm.runInNewContext(`${src.slice(start, end)}\nthis.markdown = markdown;`, ctx);
  return ctx.markdown;
}

const pages = htmlPages(PUBLIC);

test('there are served pages to check', () => {
  assert.ok(pages.length >= 15, `found ${pages.length} pages`);
});

for (const file of pages) {
  test(`no heading level skips: ${path.relative(PUBLIC, file)}`, () => {
    const { document } = parseHTML(fs.readFileSync(file, 'utf8'));
    assert.deepEqual(skips(outline(document)), []);
  });
}

const JUMPY = [
  '# Thought Leadership Series',
  '## Article 1 of 3',
  '# The headline',
  '### The argument',
  '### What the evidence shows',
  '###### Deep note',
  '## Promotional Posts',
  '### Promo Post 1',
  '#### Detail',
  '# Next part',
].join('\n\nText.\n\n');

test('renderer: a jump in the answer never skips a level, and the classes keep the look', () => {
  const markdown = loadMarkdown();
  const { document } = parseHTML(`<!doctype html><html><body><h3>Report</h3><div>${markdown(JUMPY)}</div></body></html>`);
  assert.deepEqual(skips(outline(document)), []);
  const got = [...document.querySelectorAll('div h4, div h5, div h6')].map((h) => `${h.tagName.toLowerCase()}.${h.className}`);
  assert.deepEqual(got, [
    'h4.hxr-h2', 'h5.hxr-h3', 'h4.hxr-h2', 'h5.hxr-h4', 'h5.hxr-h4', 'h6.hxr-h4',
    'h5.hxr-h3', 'h6.hxr-h4', 'h6.hxr-h4', 'h4.hxr-h2',
  ]);
});

test('renderer: an answer that starts below the top level still starts at h4', () => {
  const markdown = loadMarkdown();
  const { document } = parseHTML(`<div>${markdown('### Only a small heading\n\nText.')}</div>`);
  assert.equal(document.querySelector('h4, h5, h6').tagName, 'H4');
});

for (const file of pages.filter((p) => fs.readFileSync(p, 'utf8').includes('data-result'))) {
  test(`live answer keeps the outline: ${path.relative(PUBLIC, file)}`, () => {
    const markdown = loadMarkdown();
    const { document } = parseHTML(fs.readFileSync(file, 'utf8'));
    const slot = document.querySelector('[data-result]');
    slot.innerHTML = markdown(JUMPY);
    assert.deepEqual(skips(outline(document)), []);
  });
}
