import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { createHash } from 'node:crypto';
import { parseHTML } from 'linkedom';
import { WIDGET_HTML } from '../dist/widget-document.js';
import { HELIX_RESULTS_HTML } from '../dist/helix-results-html.js';
import { CHAIN_RESULTS_HTML } from '../dist/chain-results-html.js';

const root = new URL('../', import.meta.url);
const read = name => readFileSync(new URL(name, root), 'utf8');
// gtmhelix-main b53242a2, public/index.html and public/assets/helix.css.
// Only this exact official rule may contain white and named serif fonts.
const mark = '<span class="hx9-mark" aria-hidden="true">h</span>';
const markRule = '.hx9-mark { width: 40px; height: 40px; display: grid; place-items: center; background: var(--signal); color: #FFFFFF; font: italic 700 30px/1 Georgia, "DejaVu Serif", serif; padding-bottom: 3px; }';
const smallMark = '.hx9-mark { width: 34px; height: 34px; font-size: 26px; }';
const palette = new Set([
  '#FBF7F1', '#F3EADF', '#FFFDF9', '#1D1416', '#5A4B4E', '#641220', '#4D0D18',
  '#EADFD6', '#E3D3CA', '#C1121F', // signal red
  '#F2C6BF', '#F8E1DA', '#F3F0EB', '#D8E8EE',
  'RGBA(29,20,22,.06)', 'RGBA(29,20,22,.16)', 'RGBA(29,20,22,.55)', // shadows and masks
]);

function checkStyles(name, source) {
  // The Wave renderer decodes numeric entity keys such as "#124" (a pipe).
  const text = source.replace(markRule, '').replaceAll('%23', '#')
    .replace(/d09GMg[A-Za-z0-9+/=]+/g, '') // embedded WOFF2
    .replace(/#124(?=\||": "\|")/g, '')
    .replace(/\/\*[\s\S]*?\*\//g, '');
  const retired = /IBM\s*Plex\s*Mono|VT323|Archivo|Unbounded|\b(?:monospace|system-ui|Arial|Georgia|Consolas|Helvetica|Courier|Segoe UI|Times New Roman)\b/i;
  assert.equal(text.match(retired)?.[0], undefined, name);
  const bad = new Set();
  const literals = /#[\da-f]{3,8}\b|\b(?:rgba?|hsla?|hwb|(?:ok)?l(?:ab|ch)|color|color-mix|light-dark)\([^)]*\)/gi;
  for (const [value] of text.matchAll(literals)) {
    if (!palette.has(value.replace(/\s/g, '').toUpperCase())) bad.add(value);
  }
  // Check gradient placement separately. A valid sky stop still fails on a card.
  for (const [, selector, body] of text.matchAll(/(?:^|[{}])([^{}]+)\{([^{}]*)(?=\})/g)) {
    const withoutRose = body.replace(/--rose:\s*#F8E1DA;/gi, '');
    if (/#(?:F2C6BF|F8E1DA|F3F0EB|D8E8EE)\b/i.test(withoutRose)) {
      assert.match(selector.trim(), /^(?:h1|(?:\.(?:hx-)?hero(?:,\s*)?)+)$/, name);
    }
  }
  // Reject named colours too, including custom properties, inline SVG and JS assignments.
  const names = /(?:--[\w-]+\s*:\s*|(?:color|fill|stroke|fillStyle|strokeStyle|background(?:Color)?)\s*=\s*["'])([a-z]+)(?=\s*[;}"'])/gi;
  for (const [, word] of text.matchAll(names)) {
    if (!/^(?:currentColor|transparent|none|inherit|initial|unset|auto)$/i.test(word)) bad.add(word);
  }
  for (const [, value] of text.matchAll(/(?<![\w-])(?:[\w-]*color|background(?:-image)?|fill|stroke|border(?:-(?:top|bottom|left|right))?|outline|box-shadow|text-shadow)\s*:\s*([^;{}"'<>]+)/gi)) {
    const rest = value.replace(literals, '').replace(/var\(--[\w-]+\)/g, '');
    for (const [word] of rest.matchAll(/(?<![\w-])[a-z][a-z-]*\b/gi)) {
      if (!/^(?:currentColor|transparent|none|inherit|initial|unset|auto|important|solid|dashed|dotted|double|thin|medium|thick|inset|outset|linear-gradient|radial-gradient|circle|var|url|farthest-side|at|to|top|right|bottom|left|center|no-repeat|repeat|scroll|local|fixed|cover|contain|padding-box|border-box)$/i.test(word)) bad.add(word);
    }
  }
  assert.deepEqual([...bad], [], name);
  for (const [, stack] of text.matchAll(/(?:font-family|--serif|--display)\s*:\s*([^;}<>]+)/gi)) {
    assert.match(stack.trim().replace(/['"]/g, ''), /^(?:Fraunces(?:,\s*serif)?|Instrument Sans(?:,\s*sans-serif)?|inherit|var\(--(?:serif|display)\))$/, name);
  }
  for (const [, value] of text.matchAll(/\bfont\s*:\s*([^;}<>]+)/gi)) {
    assert.match(value.trim().replace(/['"]/g, ''), /(?:^inherit| (?:Fraunces,\s*serif|Instrument Sans,\s*sans-serif|var\(--(?:serif|display)\)))$/, name);
  }
}

test('public styles, inline markup and script styles use Helix Paper', () => {
  assert.match(read('public/_headers'), /font-src 'self';/);
  const fonts = read('public/assets/fonts.css');
  for (const family of ['fraunces', 'instrumentsans']) {
    for (const style of ['normal', 'italic']) {
      const file = '/assets/fonts/' + family + '-' + style + '-latin.woff2';
      assert.ok(fonts.includes(file), file);
      assert.equal(read('public' + file).slice(0, 4), 'wOF2');
    }
  }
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
    assert.match(html, /font-src 'self';/);
    for (const font of ['fraunces', 'instrumentsans']) {
      const file = new URL('public/assets/fonts/' + font + '-normal-latin.woff2', root);
      assert.ok(html.includes(readFileSync(file).toString('base64')), name + ' missing ' + font);
    }
    assert.match(html, /Fraunces/);
    assert.match(html, /Instrument Sans/);
  }
});

function checkMark(css) {
  assert.ok(css.includes(markRule));
  assert.match(css, /--signal:\s*#C1121F/);
  assert.match(css, /\.hx9-mark \{ border-radius: 9px; \}/);
  assert.ok(css.split('@media (max-width: 900px)')[1]?.includes(smallMark));
}

test('G1 public headers and footer lockups use the official mark', () => {
  checkMark(read('public/assets/helix.css') + read('public/assets/helix-look.css'));
  checkMark(read('public/assets/chain-tools.css'));
  for (const file of readdirSync(new URL('public/', root), {recursive:true}).filter(f => f.endsWith('.html'))) {
    const {document} = parseHTML(read('public/' + file));
    const header = document.querySelector('header a .hx9-mark');
    assert.equal(header?.outerHTML, mark, file);
    assert.ok(header.parentNode.getAttribute('aria-label') || header.parentNode.textContent.includes('Helix GTM'));
    const footer = document.querySelector('footer .hx-lockup');
    if (footer) assert.equal(footer.querySelector('.hx9-mark')?.outerHTML, mark, file);
    assert.equal(document.querySelectorAll('.hx9-mark').length, footer ? 2 : 1);
  }
});

test('G1 favicons match the official files byte for byte', () => {
  // SVG from gtmhelix-tools-hub master 0aaaf573, the other two from gtmhelix-main b53242a2.
  for (const [name, hash] of Object.entries({
    'favicon.svg': '43403cc661d58cf12ec4c8bdfbf1a1f2aa8999b0cdfcb42f2cee04568a43c27b',
    'favicon.ico': '51ca84ab6f66054702c28be90735bdf86e26c1a74dbbc10a9defb67cbaced28e',
    'apple-touch-icon.png': 'd1caed5a0aaa89087377c923a117a8c68733725ddffe2cd2652bb4d8a3e820d3',
  })) {
    assert.equal(createHash('sha256').update(readFileSync(new URL('public/' + name, root))).digest('hex'), hash, name);
  }
});

test('G3 role choices are underlined until selected', () => {
  const css = read('public/assistant/launcher.css');
  const rules = selector => css.split(selector + ' {')[1]?.split('}')[0] ?? '';
  const idle = rules('.roles button');
  assert.match(idle, /text-decoration: underline;/);
  assert.match(idle, /background: transparent;/);
  assert.match(idle, /color: var\(--ox\);/);
  assert.match(rules('.roles button:hover'), /color: var\(--hover\);/);
  assert.match(rules('.roles button[aria-pressed=true]'), /background: var\(--ox\); color: var\(--cream\); text-decoration: none;/);
});

test('M1 mobile audience lines reserve the launcher width', () => {
  const css = read('public/assets/helix-look.css');
  const rule = css.match(/@media \(max-width: 767px\) \{\s*\.hx-look \.hero \.hx-for, \.hx-look \.hero \.sub \{ padding-inline-end: (\d+)px; \}/);
  assert.ok(rule && Number(rule[1]) + 16 >= 44, 'allow for the tab after the minimum page gutter');
  for (const tool of ['sales-enablement-content','thought-leadership-series']) {
    const {document} = parseHTML(read('public/tools/' + tool + '/index.html'));
    assert.ok(document.querySelector('.hx-look .hero .hx-for'), tool);
  }
});

test('G2 every results header has the official mark, navigation and one contact action', () => {
  for (const html of [HELIX_RESULTS_HTML, CHAIN_RESULTS_HTML, WIDGET_HTML]) {
    const { document } = parseHTML(html);
    checkMark(document.querySelector('style').textContent);
    const nav = document.querySelector('header nav');
    assert.equal(nav?.querySelector('.hx9-mark')?.outerHTML, mark);
    assert.equal(nav.querySelector('.brand').textContent, 'hHelix GTM Consulting');
    assert.equal(nav.querySelector('.contact').getAttribute('href'), 'https://gtmhelix.com/lets-get-started/');
    assert.equal(nav.querySelectorAll('.contact').length, 1);
    assert.equal(nav.querySelector('.contact').textContent, 'Work with Shashwat');
    assert.equal(nav.querySelectorAll('a[target="_blank"][rel="noopener noreferrer"]').length, 1);
  }
});

test('B1 compare the complete hidden Wave notice with both shipped licences and the reviewed DOM', () => {
  const { document } = parseHTML(WIDGET_HTML);
  const notices = document.querySelector('footer details[hidden]');
  assert.equal(notices.querySelector('summary').textContent, 'Font notices');
  const text = notices.querySelector('pre').textContent;
  const files = ['Fraunces', 'InstrumentSans'].map(name => read('public/assets/fonts/chain-' + name + '-OFL.txt'));
  assert.equal(text, files.join('\n'));
  // Pin the complete text node at 073ef096. The r2 notice covered the retired fonts.
  assert.equal(createHash('sha256').update(text).digest('hex'), '1cd594aa4f24371fca6e252db53c3a0283e8714fefdc8df58cf784890b9dc7c3');
});

test('G2 the contact action is the only destination in every rendered header', () => {
  const dir = 'tests/hardening-20261224/snapshots/';
  const snapshots = readdirSync(new URL(dir, root)).filter(f => /\.(helix|wave)\..*\.snap$/.test(f));
  assert.equal(snapshots.length, 9);
  for (const html of [HELIX_RESULTS_HTML, CHAIN_RESULTS_HTML, WIDGET_HTML, ...snapshots.map(f => read(dir + f))]) {
    const header = parseHTML(html).document.querySelector('header');
    assert.equal(header.querySelectorAll('a').length, 1);
    assert.equal(header.querySelector('a').textContent, 'Work with Shashwat');
    assert.equal(header.querySelector('.brand').closest('a'), null);
    assert.doesNotMatch(header.textContent, /All tools|Guides/);
  }
});

test('P1 hero stops, dots and rose treatments use the approved tokens', () => {
  const main = read('public/assets/helix.css');
  const chain = read('public/assets/chain-tools.css');
  for (const css of [main, chain, read('scripts/widget-paper.css')]) {
    assert.match(css, /linear-gradient\([^)]*#F2C6BF[^)]*#F8E1DA[^)]*#F3F0EB[^)]*#D8E8EE[^)]*\)/);
  }
  for (const css of [main, chain]) {
    assert.match(css, /hero::before\s*\{[^}]*radial-gradient\(circle,\s*#641220 /);
    assert.match(css, /hero::after\s*\{[^}]*radial-gradient\(circle,\s*#1D1416 /);
  }
  assert.match(main, /--rose: #F8E1DA;/);
  for (const invalid of ['#F6E1DD', 'rgba(176,52,44,.42)', 'rgba(60,38,34,.22)']) {
    assert.throws(() => checkStyles('accent', '.accent { background: ' + invalid + '; }'), assert.AssertionError);
  }
});
