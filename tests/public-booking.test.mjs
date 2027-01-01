import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { parseHTML } from 'linkedom';

const root = new URL('../public/', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');
const analytics = read('assets/analytics.js');
const resultPage = 'tools/customer-result-to-content/index.html';
const booking = 'https://gtmhelix.com/book/';
const counts = new Map([['index.html', 1], [resultPage, 1]]);
for (const tool of [
  'case-study-generator', 'content-repurposer', 'craft-content-improver', 'newsletter-builder',
  'sales-enablement-content', 'testimonial-capture', 'thought-leadership-series', 'webinar-script',
]) counts.set('tools/' + tool + '/index.html', 2);

test('Public pages have no Calendly links and all 18 booking links go to Helix', () => {
  const found = new Map();
  for (const path of readdirSync(root, { recursive: true })) {
    if (!/\.html?$/i.test(path)) continue;
    const { document } = parseHTML(read(path));
    let total = 0;
    for (const link of document.querySelectorAll('a[href], area[href]')) {
      const href = link.getAttribute('href');
      assert.doesNotMatch(new URL(href, 'https://example.org/').hostname, /(^|\.)calendly\.com$/, path);
      if (href === booking) total++;
    }
    if (counts.has(path)) found.set(path, total);
  }
  assert.deepEqual(found, counts);
});

test('Every public page loads the shared consent-aware analytics script once before look.js', () => {
  const version = createHash('sha256').update(analytics).digest('hex').slice(0, 10);
  for (const path of readdirSync(root, { recursive: true })) {
    if (!/\.html?$/i.test(path)) continue;
    const { document } = parseHTML(read(path));
    const scripts = document.querySelectorAll('script[src^="/assets/analytics.js"]');
    assert.equal(scripts.length, 1, path);
    const [script] = scripts;
    assert.equal(script.parentElement, document.head, path);
    assert.equal(script.getAttribute('src'), '/assets/analytics.js?v=' + version, path);
    assert.ok(script.hasAttribute('defer'), path);
    assert.equal(script.getAttribute('data-privacy'), '/privacy/', path);
    assert.ok(script.nextElementSibling?.matches('script[src^="/assets/look.js"]'), path);
  }
});

test('The analytics script matches the booking release byte for byte', () => {
  assert.equal(createHash('sha256').update(analytics).digest('hex'),
    'e82743c7cb156e474587713067075670ea5c2696b4439bbc7c5f608cb92989cd');
});

for (const path of ['index.html', 'tools/case-study-generator/index.html', resultPage]) {
  for (const target of ['_self', '_blank']) {
    test(path + ' records one booking lead for ' + target + ' before and after consent', () => {
      for (const accepted of [false, true]) {
        const { document, Event } = parseHTML(read(path));
        assert.equal(document.querySelectorAll('script[src^="/assets/analytics.js"]').length, 1);
        const pathname = '/' + path.replace('index.html', '');
        const events = [], timers = [];
        const window = {
          dataLayer: [],
          location: { pathname, href: 'https://example.org' + pathname },
          localStorage: { getItem: () => accepted ? 'granted' : null },
          AhrefsAnalytics: { sendEvent: name => events.push(name) },
          addEventListener() {}, removeEventListener() {},
        };
        const setTimeout = (fn, delay) => timers.push(delay);
        runInNewContext(analytics, { document, window, URL, setTimeout });
        const label = path === resultPage ? 'book 45 minutes' : 'Book 45 minutes with Shashwat';
        const links = [...document.querySelectorAll('a[href]')]
          .filter(a => a.textContent.trim() === label);
        assert.equal(links.length, counts.get(path));
        for (const link of links) {
          link.target = target;
          const click = new Event('click', { bubbles: true, cancelable: true });
          click.button = 0;
          link.dispatchEvent(click);
          const calls = window.dataLayer.splice(0);
          const leads = calls.filter(([type]) => type === 'event');
          assert.equal(leads.length, 1);
          const [, name, fields] = leads[0];
          assert.deepEqual([name, fields.method, fields.lead_page], ['generate_lead', 'booking', pathname]);
          assert.deepEqual(events.splice(0), ['lead_booking']);
          assert.equal(click.defaultPrevented, target === '_self');
          assert.deepEqual(timers.splice(0), target === '_self' ? [600] : []);
          if (link === links[0]) {
            const consent = calls.filter(([type]) => type === 'consent');
            assert.deepEqual(consent.map(([, action, data]) => [action, data.analytics_storage]),
              [['default', accepted ? 'granted' : 'denied']]);
          }
        }
      }
    });
  }
}
