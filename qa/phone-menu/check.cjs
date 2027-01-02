// From the repository root, with Playwright and Chromium available:
// node qa/phone-menu/check.cjs [optional screenshot path]
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require('playwright');

async function check() {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium' });
  try {
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 }, hasTouch: true, serviceWorkers: 'block'
    });
    page.setDefaultTimeout(5000);
    const bookings = [], counts = [];
    await page.route('**/*', async route => {
      const request = route.request();
      const url = new URL(request.url());
      if (url.origin === 'http://localhost') {
        const file = url.pathname.endsWith('/') ? url.pathname + 'index.html' : url.pathname;
        return route.fulfill({ path: path.join('public', file) });
      }
      if (url.href === 'https://gtmhelix.com/book/') {
        bookings.push(url.pathname);
        return route.fulfill({ status: 204 });
      }
      if (url.hostname.endsWith('.google-analytics.com')) {
        const payload = [url.search.slice(1), request.postData() || ''].join('&');
        for (const line of payload.split('\n')) {
          const fields = new URLSearchParams(line);
          if (fields.get('en') === 'generate_lead') counts.push(fields.get('ep.method'));
        }
        return route.fulfill({ status: 204, headers: { 'Access-Control-Allow-Origin': '*' } });
      }
      return route.abort();
    });
    await page.goto('http://localhost/tools/case-study-generator/');
    await page.evaluate(() => document.fonts.ready);
    const toggle = page.locator('.hx9-menu summary');
    const menu = page.locator('.hx9-menu-nav');
    const link = page.locator('a[href$="/book/"]:visible');
    const consent = page.locator('#hx-consent');
    await toggle.tap();
    assert(await menu.isVisible());
    await link.evaluate(a => a.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
    if (process.argv[2]) await page.screenshot({ path: process.argv[2] });
    async function centerHitsLink() {
      return link.evaluate(a => {
        const b = a.getBoundingClientRect();
        return a.contains(document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2));
      });
    }
    assert(await centerHitsLink(), 'The open menu intercepted the booking link after scrolling');
    assert(await consent.isVisible());
    await toggle.focus();
    await page.keyboard.press('Enter');
    assert(await menu.isVisible());
    await page.keyboard.press('Tab');
    assert(await menu.evaluate(nav => nav.contains(document.activeElement)));
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Space');
    assert(!(await menu.isVisible()));
    await consent.getByRole('button', { name: 'Accept' }).tap();
    assert.equal(await page.evaluate(() => localStorage.getItem('helix-consent')), 'granted');
    await link.tap();
    // The bundled analytics script can batch leads for several seconds.
    await page.waitForTimeout(8000);
    assert.deepEqual(bookings, ['/book/']);
    assert.deepEqual(counts, ['booking']);
    console.log('One booking navigation and one Google Analytics booking lead intercepted locally.');
    await page.setViewportSize({ width: 360, height: 800 });
    await page.reload();
    await page.evaluate(() => document.fonts.ready);
    await link.evaluate(a => a.scrollIntoView({ block: 'center', behavior: 'instant' }));
    assert(await centerHitsLink(), 'Wrapped link has a gap at its center');
    await page.evaluate(() => window.helixCookieChoice());
    await consent.getByRole('button', { name: 'Decline' }).focus();
    await page.keyboard.press('Enter');
    assert.equal(await page.evaluate(() => localStorage.getItem('helix-consent')), 'denied');
    console.log('Booking centers, touch, keyboard and both consent choices passed.');
  } finally {
    await browser.close();
  }
}
check().catch(error => { console.error(error); process.exitCode = 1; });
