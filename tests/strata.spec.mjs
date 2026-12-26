import { test, expect } from '@playwright/test';

test('the console headline counts the same alarms as the list, down to none', async ({ page }) => {
  await page.goto('/strata/console/');
  const state = page.locator('#ov-state');
  for (const [words, pill] of [['running, three alarms', '3 active'], ['running, two alarms', '2 active'], ['running, one alarm', '1 active']]) {
    await expect(state).toHaveText(words);
    await expect(page.locator('#al-count')).toHaveText(pill);
    await page.locator('#alarms [data-ack]').first().click();
  }
  await expect(state).toHaveText('running');
  await expect(page.locator('#al-count')).toHaveText('All clear');
});

test('the case study quotes the numbers the rack builder really gives', async ({ page }) => {
  await page.goto('/strata/case-study/');
  const rows = await page.$$eval('tbody tr', (trs) => trs.map((tr) => [...tr.cells].map((c) => c.textContent.trim())));
  await page.goto('/strata/');
  for (const [i, preset] of ['web', 'storage', 'ai'].entries()) {
    await page.locator(`[data-preset="${preset}"]`).click();
    await expect(page.locator('#m-power')).toHaveText(rows[i][1]);
    await expect(page.locator('#p-name')).toHaveText(rows[i][0].split(': ')[1]);
    await expect(page.locator('#p-price')).toHaveText(rows[i][3] + '/mo');
  }
});
