// Shared by all three offline UI documents. Keep their script and style CSP pins
// tied to the final bytes after inserting the current stylesheet and fonts.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const fonts = [
  ['Fraunces', '100 900'],
  ['Instrument Sans', '400 700'],
];
const asset = name => readFileSync(new URL('../public/assets/fonts/' + name, import.meta.url));
const notices = fonts.map(([family]) =>
  asset('chain-' + family.replace(' ', '') + '-OFL.txt').toString('utf8'),
).join('\n');

// UI documents have no public asset origin. Register WOFF2 buffers directly
// instead of authorizing a network host or a data URL in font-src.
const files = fonts.map(([family, weight]) => [
  family, weight,
  asset(family.toLowerCase().replace(' ', '') + '-normal-latin.woff2').toString('base64'),
]);
const fontScript = `if (document.fonts && typeof FontFace === 'function') {
  for (const [family, weight, base64] of ${JSON.stringify(files)}) {
    const bytes = Uint8Array.from(atob(base64), c => c.charCodeAt(0));
    document.fonts.add(new FontFace(family, bytes, {weight, display: 'swap'}));
  }
}
`;

export function applyPaper(template) {
  let css = readFileSync(new URL('./widget-paper.css', import.meta.url), 'utf8');
  if (!template.includes('{{font-notices}}')) css += `\n/* ${notices} */\n`;
  let html = template
    .replace('{{font-notices}}', () => notices.replaceAll('&', '&amp;').replaceAll('<', '&lt;'))
    .replace('font-src data:', "font-src 'self'")
    .replace(/<style>[\s\S]*?<\/style>/, () => `<style>${css}</style>`)
    .replace('<script>', () => '<script>' + fontScript);
  for (const tag of ['script', 'style']) {
    const body = html.split(`<${tag}>`)[1].split(`</${tag}>`)[0];
    const digest = createHash('sha256').update(body).digest('base64');
    html = html.replace(new RegExp(tag + "-src 'sha256-[^']+'"), tag + "-src 'sha256-" + digest + "'");
  }
  return html;
}

// The Python chain generator supplies its specialized template over stdin.
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.stdout.write(applyPaper(readFileSync(0, 'utf8')));
}
