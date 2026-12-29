import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { parseHTML } from 'linkedom';

const script = readFileSync(new URL('../public/assets/analytics.js', import.meta.url), 'utf8');
const booking = 'https://gtmhelix.com/book/';
const calendly = 'https://calendly.com/example/meeting';

function click(href, { target = '', choice, modifiers = {} } = {}) {
  const { document, Event } = parseHTML('<html><head></head><body><a><span>Book</span></a></body></html>');
  const timers = [], events = [], visits = [], storage = new Map();
  const window = {
    dataLayer: [],
    location: {
      pathname: '/docs/',
      get href() { return 'https://example.invalid/docs/?source=private'; },
      set href(value) { visits.push(value); },
    },
    localStorage: { getItem: key => storage.get(key), setItem: (key, value) => storage.set(key, value) },
    AhrefsAnalytics: { sendEvent: (...args) => events.push(args) },
    addEventListener() {}, removeEventListener() {},
  };
  const setTimeout = (fn, delay) => timers.push({ fn, delay });
  runInNewContext(script, { document, window, URL, setTimeout });
  if (choice) document.querySelector(choice).click();
  const link = document.querySelector('a');
  link.href = href;
  link.target = target;
  const event = new Event('click', { bubbles: true, cancelable: true });
  Object.assign(event, { button: 0 }, modifiers);
  link.firstChild.dispatchEvent(event);
  const calls = window.dataLayer.map(args => [...args]);
  const consent = calls.filter(([type]) => type === 'consent').map(([, action, fields]) => [action, fields.analytics_storage]);
  const leads = calls.filter(([type]) => type === 'event');
  return { prevented: event.defaultPrevented, timers, events, visits, consent, leads };
}

function checkLead({ leads, events }, method) {
  assert.equal(leads.length, 1);
  const [type, name, fields, ...extra] = leads[0];
  assert.deepEqual([type, name, ...extra], ['event', 'generate_lead']);
  const { event_callback, ...payload } = fields;
  assert.equal(typeof event_callback, 'function');
  assert.deepEqual(payload, { method, lead_page: '/docs/', transport_type: 'beacon' });
  assert.deepEqual(events, [['lead_' + method]]);
  return event_callback;
}

test('Same tab booking waits for delivery and navigates once', () => {
  const result = click(booking, { choice: '.hx-a' });
  const finish = checkLead(result, 'booking');
  assert.deepEqual(result.consent, [['default', 'denied'], ['update', 'granted']]);
  assert.equal(result.prevented, true);
  assert.deepEqual(result.visits, []);
  assert.deepEqual(result.timers.map(t => t.delay), [600]);
  finish();
  assert.deepEqual(result.visits, [booking]);
  result.timers[0].fn();
  assert.deepEqual(result.visits, [booking]);
});

test('Booking preserves the query for navigation only and waits at most 600 ms', () => {
  const href = 'https://www.gtmhelix.com/book?ref=private&slot=1';
  const result = click(href, { target: '_self' });
  const finish = checkLead(result, 'booking');
  assert.equal(result.prevented, true);
  assert.deepEqual(result.visits, []);
  assert.deepEqual(result.timers.map(t => t.delay), [600]);
  result.timers[0].fn();
  assert.deepEqual(result.visits, [href]);
  finish();
  assert.deepEqual(result.visits, [href]);
});

test('New tab and modified booking clicks leave navigation to the browser', () => {
  for (const options of [{ target: '_blank' }, { modifiers: { ctrlKey: true } }, { modifiers: { metaKey: true } }, { modifiers: { shiftKey: true } }]) {
    const result = click(booking, options);
    checkLead(result, 'booking')();
    assert.equal(result.prevented, false);
    assert.deepEqual(result.timers, []);
    assert.deepEqual(result.visits, []);
  }
});

test('Only the exact HTTPS booking page qualifies', () => {
  for (const href of [
    'https://gtmhelix.com/books', booking + 'more', 'https://gtmhelix.com/?next=/book/',
    'http://gtmhelix.com/book/', 'https://gtmhelix.com.example.org/book/',
    'https://other.gtmhelix.com/book/', 'https://gtmhelix.com@other.invalid/book/',
    'https://gtmhelix.com:8080/book/',
  ]) {
    const result = click(href);
    assert.deepEqual(result.leads, [], href);
    assert.deepEqual(result.events, [], href);
    assert.equal(result.prevented, false, href);
    assert.deepEqual(result.timers, [], href);
  }
  checkLead(click('https://gtmhelix.com/book'), 'booking');
  checkLead(click('https://www.gtmhelix.com/book/'), 'booking');
});

for (const [state, choice] of [['before a choice', undefined], ['after Decline', '.hx-d']]) {
  test('Booking matches Calendly ' + state, () => {
    const expected = [['default', 'denied']];
    if (choice) expected.push(['update', 'denied']);
    for (const [href, method] of [[calendly, 'calendly'], [booking, 'booking']]) {
      const result = click(href, { choice });
      assert.deepEqual(result.consent, expected);
      checkLead(result, method);
      assert.equal(result.prevented, true);
      assert.deepEqual(result.timers.map(t => t.delay), [600]);
    }
  });
}
