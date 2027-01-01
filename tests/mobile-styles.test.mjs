import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { parseHTML } from 'linkedom';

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

test('The open assistant panel stays inside the fixed host on phones', () => {
  const { document } = parseHTML('<style>' + css('assistant/launcher.css') + '</style>');
  const rules = Array.from(document.querySelector('style').sheet.cssRules);
  const host = rules.find(rule => rule.selectorText === ':host').style;
  const panel = rules.find(rule => rule.selectorText === '.panel').style;
  assert.equal(host.position, 'fixed');
  assert.equal(host.top, '50%');
  assert.match(host.transform, /^translateY\(-50%\)$/i);
  const panelHeight = panel.getPropertyValue('max-height');
  assert.equal(panelHeight, 'min(590px, calc(100dvh - 96px))');

  // Opening unhides .panel in the shadow root. Keep it in the centred host's
  // normal flow, including open-state selectors and narrower phone breakpoints.
  for (const rule of rules.flatMap(rule => rule.cssRules ? Array.from(rule.cssRules) : [rule])) {
    const { selectorText, style } = rule;
    if (/\.panel(?![-\w])|#helix-panel\b/.test(selectorText)) {
      assert.equal(style.position || 'static', 'static', selectorText);
      assert.equal(style.getPropertyValue('max-height') || panelHeight, panelHeight, selectorText);
    } else if (selectorText.includes(':host')) {
      assert.equal(style.position || 'fixed', 'fixed', selectorText);
      assert.equal(style.top || host.top, host.top, selectorText);
      assert.equal(style.transform || host.transform, host.transform, selectorText);
    }
  }
});
