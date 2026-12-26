import { test, expect } from '@playwright/test';

const PATH = '/northvale/site/';

test.describe('on a phone', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(PATH);
  });

  test('the menu holds the section links, and closes on a choice, Escape and a tap outside', async ({ page }) => {
    const btn = page.locator('#menu-btn'), menu = page.locator('#menu');
    await expect(menu).toBeHidden();
    await btn.click();
    await expect(btn).toHaveAttribute('aria-expanded', 'true');
    await expect(menu.locator('a')).toHaveText(['Trips', 'Am I ready?', 'Guides', 'About']);
    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
    await expect(btn).toBeFocused();
    await btn.click();
    await page.mouse.click(200, 700);
    await expect(menu).toBeHidden();
    await btn.click();
    await menu.locator('a', { hasText: 'Guides' }).click();
    await expect(menu).toBeHidden();
    await expect(btn).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('#guides')).toBeInViewport();
  });

  for (const width of [320, 390]) {
    test(`the elevation chart's labels don't collide and its readout stays inside the card at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      const boxes = await page.$$eval('.profile .ax, .profile .hut, .profile .hp, .profile .hint', (els) => els.map((e) => { const r = e.getBoundingClientRect(); return { t: e.textContent.trim(), l: r.left, r: r.right, top: r.top, b: r.bottom, w: r.width }; }).filter((b) => b.w));
      expect(boxes.length).toBeGreaterThanOrEqual(7);
      for (const [i, a] of boxes.entries()) for (const b of boxes.slice(i + 1)) {
        expect(a.l < b.r && b.l < a.r && a.top < b.b && b.top < a.b, `"${a.t}" over "${b.t}"`).toBe(false);
      }
      for (const key of ['Home', 'End']) {
        await page.locator('#handle').focus();
        await page.keyboard.press(key);
        const [tip, card] = [await page.locator('#tip').boundingBox(), await page.locator('.profile-card').boundingBox()];
        expect(tip.x, key).toBeGreaterThanOrEqual(card.x);
        expect(tip.x + tip.width, key).toBeLessThanOrEqual(card.x + card.width);
      }
    });
  }
});

test('the wide layout keeps its links in the bar, with no menu button', async ({ page }) => {
  await page.goto(PATH);
  await expect(page.locator('.nav-links a')).toHaveCount(4);
  await expect(page.locator('#menu-btn')).toBeHidden();
});

test('the first-visit intro is short, and does not play again', async ({ page }) => {
  await page.addInitScript(() => new MutationObserver(() => {
    const on = document.documentElement.classList.contains('intro');
    if (on) window.introFrom ??= performance.now(); else if (window.introFrom) window.introTo ??= performance.now();
  }).observe(document, { subtree: true, attributes: true, attributeFilter: ['class'] }));
  await page.goto(PATH);
  await page.waitForFunction(() => window.introTo);
  // designed to end in under 2 seconds; the margin is for busy test machines
  expect(await page.evaluate(() => window.introTo - window.introFrom)).toBeLessThan(3500);
  await page.reload();
  expect(await page.evaluate(() => document.documentElement.classList.contains('intro'))).toBe(false);
});
