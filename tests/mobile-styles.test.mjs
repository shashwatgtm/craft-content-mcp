import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const css = path => readFileSync(new URL('../public/' + path, import.meta.url), 'utf8');
const look = css('assets/helix-look.css');

test('Only hero labels get the deeper text colour over the dots', () => {
  assert.match(look, /\.hx-look \.tag\s*\{[^}]*color:\s*var\(--ox\);/);
  assert.match(look, /\.hx-look \.hero \.tag\s*\{[^}]*color:\s*var\(--ox-d\);/);
});

test('The mobile launcher stays in flow with its label and the dialog stays fixed', () => {
  const sheet = css('assistant/launcher.css');
  const mobile = sheet.match(/@media\s*\(max-width:\s*767px\)\s*\{((?:[^{}]|\{[^{}]*\})*)\}/)?.[1];
  assert.ok(mobile);
  assert.match(mobile, /:host\(:not\(\[hidden\]\)\)\s*\{[^}]*position:\s*static;[^}]*transform:\s*none;/);
  assert.match(mobile, /button\.launcher\s*\{[^}]*width:\s*auto;[^}]*min-width:\s*44px;/);
  assert.doesNotMatch(mobile, /clip(?:-path)?:|border-right:\s*0|border-radius:\s*10px 0/);
  assert.match(mobile, /\.panel\s*\{[^}]*position:\s*fixed;[^}]*var\(--helix-bottom/);
});
