import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const css = path => readFileSync(new URL('../public/' + path, import.meta.url), 'utf8');
const look = css('assets/helix-look.css');

test('Only hero labels get the deeper text colour over the dots', () => {
  assert.match(look, /\.hx-look \.tag\s*\{[^}]*color:\s*var\(--ox\);/);
  assert.match(look, /\.hx-look \.hero \.tag\s*\{[^}]*color:\s*var\(--ox-d\);/);
});

test('The mobile launcher stays fixed with a 44px square button and a screen reader label', () => {
  const sheet = css('assistant/launcher.css');
  assert.match(sheet, /:host\s*\{[^}]*position:\s*fixed;[^}]*transform:\s*translateY\(-50%\);/);
  const mobile = sheet.match(/@media\s*\(max-width:\s*767px\)\s*\{((?:[^{}]|\{[^{}]*\})*)\}/)?.[1];
  assert.ok(mobile);
  assert.doesNotMatch(mobile, /:host[^{]*\{[^}]*(?:position:\s*static|transform:\s*none)/);
  assert.match(mobile, /\.launcher\s*\{\s*width:\s*44px;\s*height:\s*44px;/);
  const label = mobile.match(/\.launcher span\s*\{([^}]*)\}/)?.[1];
  assert.ok(label);
  assert.match(label, /position:\s*absolute;.*width:\s*1px;.*height:\s*1px;.*overflow:\s*hidden;.*clip:\s*rect\(0 0 0 0\)/s);
  assert.doesNotMatch(label, /display:\s*none|visibility:\s*hidden/);
});
