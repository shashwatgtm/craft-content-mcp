// Run from the repository root with Playwright and Chromium.
// node qa/phone-menu/landscape.cjs [optional 844 x 390 screenshot path]
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');

async function swipe(page, input, x, y, distance) {
  // Chromium performs the gesture, including hit testing and native scrolling.
  const send = (type, top) => input.send('Input.dispatchTouchEvent', {
    type, touchPoints: type === 'touchEnd' ? [] : [{ x, y: top }]
  });
  await send('touchStart', y);
  for (let step = 1; step <= 8; step++) {
    await send('touchMove', y - distance * step / 8);
    await page.waitForTimeout(22);
  }
  await page.waitForTimeout(120);
  await send('touchEnd');
  await page.waitForTimeout(180);
}

async function exercise(browser, width, height, keyboard) {
  const page = await browser.newPage({
    viewport: { width, height }, hasTouch: true, isMobile: true, serviceWorkers: 'block'
  });
  try {
    await page.route('**/*', route => {
      const url = new URL(route.request().url());
      if (url.origin !== 'http://localhost') return route.abort();
      return route.fulfill({ path: path.join('public', url.pathname) });
    });
    await page.goto('http://localhost/tools/case-study-generator/index.html');
    await page.evaluate(async () => {
      await document.fonts.ready;
      // Retain the same document while checking every real activation.
      const nav = document.querySelector('.hx9-menu-nav');
      window.activations = [];
      nav.addEventListener('click', e => {
        e.preventDefault();
        if (e.isTrusted) window.activations.push([...nav.querySelectorAll('a')].indexOf(e.target.closest('a')));
      });
    });
    const toggle = page.locator('.hx9-menu summary');
    const nav = page.locator('.hx9-menu-nav');
    const links = nav.locator('a');
    const consent = page.locator('#hx-consent');
    const n = await links.count();
    assert.equal(n, 11);
    const input = await page.context().newCDPSession(page);
    if (keyboard) {
      for (let i = 0; i < 10 && !await toggle.evaluate(el => el === document.activeElement); i++) {
        await page.keyboard.press('Tab');
      }
      assert(await toggle.evaluate(el => el === document.activeElement));
      await page.keyboard.press('Enter');
    } else {
      await toggle.tap();
    }
    assert(await nav.isVisible());
    assert(await consent.isVisible());
    if (!keyboard && width === 844 && process.argv[2]) await page.screenshot({ path: process.argv[2] });
    const box = await nav.boundingBox();
    const bottom = Math.min(box.y + box.height, (await consent.boundingBox()).y);
    console.log(width, keyboard ? 'keyboard' : 'touch', 'menu top', box.y, 'visible bottom', bottom);
    for (let i = 0; i < n; i++) {
      const link = links.nth(i);
      if (keyboard) {
        await page.keyboard.press('Tab');
        await page.waitForTimeout(100);
        assert(await link.evaluate(el => el === document.activeElement), 'Tab missed link ' + i);
      } else {
        for (let j = 0; j < 6; j++) {
          const rect = await link.boundingBox();
          assert(rect, 'Menu closed during swipe');
          if (rect.y + rect.height / 2 < bottom - 2) break;
          const start = bottom - 12;
          const distance = Math.min(115, start - Math.min(box.y, 75) - 16);
          await swipe(page, input, box.x + box.width / 2, start, distance);
          assert(await nav.isVisible(), 'Page scrolled and closed the menu during swipe');
        }
      }
      const point = await link.evaluate(el => {
        const r = el.getBoundingClientRect();
        const x = r.x + r.width / 2, y = r.y + r.height / 2;
        return { x, y, visible: el.contains(document.elementFromPoint(x, y)) };
      });
      assert(point.visible, 'Center obscured at link ' + i);
      if (keyboard) await page.keyboard.press('Enter');
      else await page.touchscreen.tap(point.x, point.y);
      assert.deepEqual(await page.evaluate(() => window.activations), Array.from({ length: i + 1 }, (_, j) => j));
    }
    if (keyboard) {
      await page.keyboard.press('Tab');
      assert(!(await nav.isVisible()));
    } else {
      await toggle.tap();
      assert(!(await nav.isVisible()));
    }
    for (const [name, value] of [['Accept', 'granted'], ['Decline', 'denied']]) {
      if (name === 'Decline') await page.evaluate(() => window.helixCookieChoice());
      const button = consent.getByRole('button', { name });
      if (keyboard) {
        await button.focus();
        await page.keyboard.press('Enter');
      } else await button.tap();
      assert.equal(await page.evaluate(() => localStorage.getItem('helix-consent')), value);
      assert(!(await consent.isVisible()));
    }
    console.log(width, keyboard ? 'keyboard' : 'touch', 'all links and both consent choices passed');
  } finally { await page.close(); }
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium' });
  try {
    for (const [width, height] of [[844, 390], [667, 375], [360, 800], [390, 844], [768, 1024]]) {
      for (const keyboard of [false, true]) {
        try { await exercise(browser, width, height, keyboard); }
        catch (error) { console.error(width, keyboard ? 'keyboard' : 'touch', error.message); process.exitCode = 1; }
      }
    }
  } finally { await browser.close(); }
})();
