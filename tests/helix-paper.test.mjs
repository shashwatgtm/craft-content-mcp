import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { WIDGET_HTML } from '../dist/widget-document.js';
import { HELIX_RESULTS_HTML } from '../dist/helix-results-html.js';
import { CHAIN_RESULTS_HTML } from '../dist/chain-results-html.js';

const root = new URL('../', import.meta.url);
const read = name => readFileSync(new URL(name, root), 'utf8');
const palette = new Set([
  '#FBF7F1', '#F3EADF', '#FFFDF9', '#1D1416', '#5A4B4E', '#641220', '#4D0D18',
  '#EADFD6', '#E3D3CA', '#F6E1DD', '#C1121F', // rose, signal red
  '#F2C6BF', '#F8E1DA', '#F3F0EB', '#D8E8EE',
  'RGBA(176,52,44,.42)', 'RGBA(60,38,34,.22)', // hero dots
  'RGBA(29,20,22,.06)', 'RGBA(29,20,22,.16)', 'RGBA(29,20,22,.55)', // shadows and masks
]);

function checkStyles(name, source) {
  const text = source.replace(/\/\*[\s\S]*?\*\//g, '');
  assert.doesNotMatch(text, /IBM\s*Plex\s*Mono|VT323|Archivo|Unbounded|\b(?:monospace|system-ui|Arial|Georgia|Consolas|Helvetica|Courier|Segoe UI|Times New Roman)\b/i, name);
  const bad = new Set();
  const literals = /#[\da-f]{3,8}\b|\b(?:rgba?|hsla?|hwb|(?:ok)?l(?:ab|ch)|color|color-mix|light-dark)\([^)]*\)/gi;
  for (const [value] of text.matchAll(literals)) {
    if (!palette.has(value.replace(/\s/g, '').toUpperCase())) bad.add(value);
  }
  // Reject named colours too. Inspect values only, so ids, classes and copy are not colours.
  for (const [, value] of text.matchAll(/\b(?:[\w-]*color|background|fill|stroke|border(?:-\w+)?|outline|box-shadow|text-shadow|accent-color)\s*:\s*([^;{}"'<>]+)/gi)) {
    const rest = value.replace(literals, '').replace(/var\(--[\w-]+\)/g, '');
    for (const [word] of rest.matchAll(/(?<![\w-])[a-z][a-z-]*\b/gi)) {
      if (!/^(?:currentColor|transparent|none|inherit|initial|unset|auto|important|solid|dashed|dotted|double|thin|medium|thick|inset|outset|linear-gradient|radial-gradient|circle|at|to|top|right|bottom|left|center|no-repeat|repeat|scroll|local|fixed|cover|contain|padding-box|border-box)$/i.test(word)) bad.add(word);
    }
  }
  assert.deepEqual([...bad], [], name);
  for (const [, stack] of text.matchAll(/(?:font-family|--serif|--display)\s*:\s*([^;}<>]+)/gi)) {
    assert.match(stack.trim().replace(/['"]/g, ''), /^(?:Fraunces(?:,\s*serif)?|Instrument Sans(?:,\s*sans-serif)?|inherit|var\(--(?:serif|display)\))$/, name);
  }
}

test('public styles, inline markup and script styles use Helix Paper', () => {
  for (const path of readdirSync(new URL('public/', root), {recursive:true})) {
    if (/\.(?:css|html|m?js)$/.test(path)) checkStyles(path, read('public/' + path));
    assert.doesNotMatch(path, /(?:Archivo|IBMPlexMono|VT323).*\.(?:woff2?|txt)$/i);
  }
});

test('every shipped widget uses Helix Paper in source and dist', () => {
  for (const [name, html] of Object.entries({
    'widget-document': WIDGET_HTML,
    'helix-results-html': HELIX_RESULTS_HTML,
    'chain-results-html': CHAIN_RESULTS_HTML,
  })) {
    const generated = read('src/' + name + '.ts').match(/export const \w+ = (".*");/);
    assert.equal(JSON.parse(generated[1]) === html, true, name + ' differs from dist');
    checkStyles(name, html);
    assert.match(html, /font-src 'self'/);
    assert.match(html, /Fraunces/);
    assert.match(html, /Instrument Sans/);
  }
});
