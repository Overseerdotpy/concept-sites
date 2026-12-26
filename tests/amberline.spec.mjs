import { test, expect } from '@playwright/test';

const text = (page, sel) => page.locator(sel).first().innerText().then((t) => t.replace(/\s+/g, ' ').trim());
const money = (s) => parseFloat(s.replace(/[^0-9.]/g, ''));
const rows = (page) => page.locator('#rows > *').count();
const filter = (page, name) => page.locator('button[data-f]', { hasText: new RegExp('^' + name) }).first().click();

test.describe('app home', () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/amberline/app/');
  });

  test('the filters partition the invoices exactly', async ({ page }) => {
    const counts = {};
    for (const f of ['On its way', 'Overdue', 'Paid', 'Draft']) { await filter(page, f); counts[f] = await rows(page); }
    await filter(page, 'All');
    const all = await rows(page);
    expect(Object.values(counts).reduce((a, b) => a + b, 0)).toBe(all);
    expect(counts).toEqual({ 'On its way': 3, Overdue: 1, Paid: 2, Draft: 1 });
  });

  test('New bill opens the four-step New bill flow', async ({ page }) => {
    await page.click('#btn-new');
    await expect(page).toHaveURL(/\/amberline\/app\/new\/$/);
    await expect(page.locator('#bar-step')).toHaveText('Step 1 of 4');
  });

  test('marking an invoice paid moves exactly 25% of it into the tax pot', async ({ page }) => {
    const pot0 = money(await text(page, '#pot-total'));
    const row = page.locator('#rows > *', { has: page.locator('button', { hasText: 'Mark paid' }) }).first();
    const amount = money((await row.innerText()).match(/\$[\d,]+\.\d{2}/)[0]);
    await row.locator('button', { hasText: 'Mark paid' }).click();
    await expect(page.locator('#toast')).toContainText('moved to your tax pot');
    expect(money(await text(page, '#pot-total'))).toBeCloseTo(pot0 + amount * 0.25, 2);
    await filter(page, 'Paid');
    expect(await rows(page)).toBe(3);
  });

  test('"Paid this month" and the October bar agree, and count only money that arrived in October', async ({ page }) => {
    const both = async () => [money(await text(page, '#s-paid')), money(await text(page, '#l-paid'))];
    expect(await both(), 'the $2,100 bill paid on 30 September is left out').toEqual([3150, 3150]);
    await page.locator('#rows button', { hasText: 'Mark paid' }).first().click();
    const [stat, bar] = await both();
    expect(stat).toBeGreaterThan(3150);
    expect(bar).toBe(stat);
  });

  test('cents are never smaller than 12px', async ({ page }) => {
    const sizes = await page.$$eval('.cents', (els) => els.map((e) => parseFloat(getComputedStyle(e).fontSize)));
    expect(sizes.length).toBeGreaterThan(5);
    expect(Math.min(...sizes)).toBeGreaterThanOrEqual(12);
  });

  test('reminding an overdue client confirms and updates the row', async ({ page }) => {
    await filter(page, 'Overdue');
    await page.locator('#rows button', { hasText: 'Remind' }).first().click();
    await expect(page.locator('#toast')).toContainText('Reminder sent to Haldane & Co.');
    expect(await text(page, '#rows')).toContain('Reminder sent just now');
  });
});

test('the landing page and logo page say what they should', async ({ page }) => {
  await page.goto('/amberline/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Know what');
  await page.goto('/amberline/logo/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('The l is the line.');
});

test('the html2canvas library is served from this site, not a CDN', async ({ page }) => {
  await page.goto('/amberline/app/');
  const srcs = await page.$$eval('script[src]', (s) => s.map((x) => x.getAttribute('src')));
  expect(srcs).toContain('../../vendor/html2canvas.min.js');
  expect(srcs.filter((s) => /cdnjs|unpkg|jsdelivr/.test(s))).toEqual([]);
});

// The New bill flow replaced the old pop-up form. The same money rules apply to its price boxes.
test.describe('new bill', () => {
  const price = (page) => page.locator('.line-item .amt-wrap input').first();
  async function toWhatYouDid(page) {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/amberline/app/new/');
    await page.locator('#clients .client').first().click();
    await page.click('#next');
    await expect(page.locator('#bar-step')).toHaveText('Step 2 of 4');
    await page.locator('.line-item input[id^="d"]').first().fill('Landing page');
  }

  test('a missing or zero price is rejected and the step stays open', async ({ page }) => {
    await toWhatYouDid(page);
    for (const bad of ['', '0', '0.00', '$']) {
      await price(page).fill(bad);
      await page.click('#next');
      await expect(page.locator('.line-item .err[id^="a"]').first(), `price "${bad}"`).toHaveText('Add a price.');
      await expect(page.locator('#bar-step')).toHaveText('Step 2 of 4');
    }
  });

  // Regression: the price box used to strip unknown characters as you typed, so a typo quietly became a
  // different bill (-5 became $5.00, 12abc became $12.00, 1.2.3 became $1.23).
  for (const bad of ['-5', '1e3', '12abc', '1.2.3', 'abc', '1,2,3x']) {
    test(`a malformed price (${bad}) is kept as typed and rejected, not reinterpreted`, async ({ page }) => {
      await toWhatYouDid(page);
      await price(page).fill(bad);
      await expect(price(page)).toHaveValue(bad);
      await page.click('#next');
      await expect(page.locator('.line-item .err[id^="a"]').first()).toHaveText('Enter an amount like 1,250 or 1,250.50.');
      await expect(page.locator('#bar-step')).toHaveText('Step 2 of 4');
    });
  }

  for (const [typed, shown] of [['1234', '$1,234.00'], ['1,234.50', '$1,234.50'], ['$2,200', '$2,200.00'], ['.5', '$0.50']]) {
    test(`a normal price (${typed}) is accepted as ${shown}`, async ({ page }) => {
      await toWhatYouDid(page);
      await price(page).fill(typed);
      await expect(page.locator('#total')).toContainText(shown);
      await page.click('#next');
      await expect(page.locator('#bar-step')).toHaveText('Step 3 of 4');
    });
  }

  test('sending a bill puts it on the dashboard and raises "Coming to you"', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/amberline/app/');
    const before = money(await text(page, '#s-coming'));
    await page.goto('/amberline/app/new/');
    await page.locator('#clients .client').first().click();
    await page.click('#next');
    await page.locator('.line-item input[id^="d"]').first().fill('Landing page');
    await price(page).fill('1234');
    await page.click('#next');
    await page.click('#next');
    await expect(page.locator('#bar-step')).toHaveText('Step 4 of 4');
    await page.click('#next');
    await expect(page.locator('#bar-step')).toHaveText('Sent');
    await page.goto('/amberline/app/');
    expect(money(await text(page, '#s-coming'))).toBeCloseTo(before + 1234, 2);
    expect(await text(page, '#rows')).toContain('$1,234.00');
  });
});
