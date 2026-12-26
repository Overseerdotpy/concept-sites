import { test, expect } from '@playwright/test';

test('the wear times on the home page cover every scent on the product page', async ({ page }) => {
  const source = await (await page.request.get('/velluma/product.html')).text();
  const range = (k) => {
    const all = [...source.matchAll(new RegExp(`"${k}": \\[(\\d+), (\\d+)\\]`, 'g'))].map((m) => [+m[1], +m[2]]);
    expect(all, 'one entry per scent').toHaveLength(5);
    return [Math.min(...all.map((r) => r[0])), Math.max(...all.map((r) => r[1]))];
  };
  await page.goto('/velluma/');
  const label = await page.locator('.rp-meter').getAttribute('aria-label');
  expect(label).toContain(`Oil alone lasts ${range('oil').join(' to ')} hours`);
  expect(label).toContain(`Layered with the mist, ${range('lay').join(' to ')} hours`);
});

test('on phones the floating bag stays away until there is something in it', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/velluma/');
  const bag = page.locator('.float-cart');
  await page.evaluate(() => window.scrollTo({ top: 2500, behavior: 'instant' }));
  await expect(bag).toHaveClass(/show/);
  await expect(bag).toBeHidden();
  await page.evaluate(() => document.querySelector('[data-add]').click());
  await expect(bag).toBeVisible();
});
