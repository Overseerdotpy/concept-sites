import { test, expect } from '@playwright/test';

const rate = (n) => '$' + (n * 2.19).toFixed(2) + '/h';
const text = (page, sel) => page.locator(sel).first().innerText().then((t) => t.replace(/\s+/g, ' ').trim());

test.describe('cluster dashboard', () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/obsidra/dashboard/');
  });

  test('billing runs live, and Pause stops only the log feed, never the meter', async ({ page }) => {
    const clock0 = await text(page, '#s-clock');
    const cost0 = parseFloat((await text(page, '#s-cost')).replace('$', ''));
    await expect.poll(() => text(page, '#s-clock'), { timeout: 5000 }).not.toBe(clock0);
    expect(parseFloat((await text(page, '#s-cost')).replace('$', ''))).toBeGreaterThan(cost0);

    const lines = () => page.locator('#logs > *').count();
    await page.click('#btn-pause');
    await expect(page.locator('#btn-pause')).toHaveText('Resume');
    await expect(page.locator('#btn-pause')).toHaveAttribute('aria-pressed', 'true');
    await page.waitForTimeout(1800); // let an in-flight log line land
    const frozenLines = await lines();
    const clockPaused = await text(page, '#s-clock');
    await page.waitForTimeout(3600);
    expect(await lines(), 'log feed while paused').toBe(frozenLines);
    expect(await text(page, '#s-clock'), 'billing clock keeps running while the log is paused').not.toBe(clockPaused);

    await page.click('#btn-pause');
    await expect(page.locator('#btn-pause')).toHaveText('Pause');
    await expect.poll(lines, { timeout: 6000 }).toBeGreaterThan(frozenLines);
  });

  test('scaling shows the exact new price before you confirm, then applies it', async ({ page }) => {
    expect(await text(page, '#scale-rate')).toContain(rate(8));
    await page.click('#btn-scale');
    await expect(page.locator('#confirm-scale')).toHaveText('No change');
    for (const n of [4, 16, 32]) {
      await page.locator(`#dlg-scale button[data-n="${n}"]`).click();
      await expect(page.locator('#confirm-scale')).toHaveText(`Scale to ${n} GPUs`);
      expect(await text(page, '#scale-rate')).toContain(rate(n));
    }
    await page.locator('#dlg-scale button[data-n="16"]').click();
    await page.click('#confirm-scale');
    await expect(page.locator('#gpu-count-label')).toHaveText('16 × H100 80 GB');
    await expect(page.locator('#gpus > *')).toHaveCount(16);
    await expect(page.locator('#toast')).toContainText(`Now billing ${rate(16)}`);
    expect(await text(page, '#s-rate')).toContain(rate(16));
  });

  test('stopping asks first, shows the cost so far, and Keep running backs out', async ({ page }) => {
    await page.click('#btn-stop');
    await expect(page.locator('#dlg-stop')).toBeVisible();
    expect(await text(page, '#stop-cost')).toMatch(/^\$\d+\.\d{3}$/);
    await page.locator('#dlg-stop button', { hasText: 'Keep running' }).click();
    await expect(page.locator('#dlg-stop')).toBeHidden();
    await expect(page.locator('#gpus > *')).toHaveCount(8);
  });
});

test('the landing page headline and terminal are there, and the commands are keyboard reachable', async ({ page }) => {
  await page.goto('/obsidra/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Rent H100s by the second.');
  await expect(page.locator('.cmd-row code')).toHaveCount(3);
  for (const code of await page.locator('.cmd-row code').all()) await expect(code).toHaveAttribute('tabindex', '0');
});

test('the case study keeps its failing-contrast specimen labelled as a specimen', async ({ page }) => {
  await page.goto('/obsidra/case-study/');
  await expect(page.locator('[data-specimen]')).toHaveCount(1);
  await expect(page.locator('[data-specimen] .verdict')).toContainText('Fails WCAG AA');
});

test.describe('theme switch and demo account', () => {
  test('the theme switch flips the page, and the choice follows you to other pages', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/obsidra/');
    const bg = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    const light = await bg();
    await page.locator('.nav [data-theme-toggle]').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect.poll(bg).toBe('rgb(11, 11, 16)');
    expect(light).toBe('rgb(246, 246, 251)');
    await expect(page.locator('.nav [data-theme-toggle]')).toHaveAttribute('aria-label', 'Switch to light theme');
    for (const path of ['/obsidra/dashboard/', '/obsidra/case-study/', '/obsidra/deploy/', '/obsidra/signin/', '/obsidra/signup/']) {
      await page.goto(path);
      await expect(page.locator('html'), path).toHaveAttribute('data-theme', 'dark');
      await expect(page.locator('[data-theme-toggle]').first(), path).toBeVisible();
    }
  });

  test('sign up: checks the fields, asks for a code, signs you in, and never stores the password', async ({ page }) => {
    await page.goto('/obsidra/signup/');
    await page.getByRole('button', { name: 'Create account' }).click();
    await expect(page.locator('#su-name-err')).toHaveText('Enter your name.');
    await expect(page.locator('#su-name')).toBeFocused();
    await page.fill('#su-name', 'Jordan Lee');
    await page.fill('#su-email', 'jordan@example');
    await page.fill('#su-pass', 'short');
    await page.getByRole('button', { name: 'Create account' }).click();
    await expect(page.locator('#su-email-err')).toContainText('you@company.com');
    await page.fill('#su-email', 'jordan@example.com');
    await page.fill('#su-pass', 'correct-horse-9');
    await expect(page.locator('[data-rule="len"]')).toHaveClass(/ok/);
    await page.check('#su-agree');
    await page.getByRole('button', { name: 'Create account' }).click();
    await expect(page.locator('#t-code')).toBeVisible();
    await expect(page.locator('#code-to')).toHaveText('jordan@example.com');
    await page.locator('#su-code').pressSequentially('12a3456');
    await expect(page.locator('#t-done')).toContainText("You're in, Jordan.");
    const stored = await page.evaluate(() => JSON.stringify(localStorage) + JSON.stringify(sessionStorage));
    expect(stored).toContain('jordan@example.com');
    expect(stored).not.toContain('correct-horse-9');
    await page.click('#done-go');
    await expect(page).toHaveURL(/\/obsidra\/dashboard\//);
    await expect(page.locator('.side [data-user-name]')).toHaveText('Jordan Lee');
  });

  test('sign in, then the landing page shows you as signed in, and sign out undoes it', async ({ page }) => {
    await page.goto('/obsidra/signin/');
    await page.getByRole('button', { name: 'Sign in', exact: true }).click();
    await expect(page.locator('#si-email-err')).toHaveText('Enter your email.');
    await page.fill('#si-email', 'sam.whitfield@northbeam.io');
    await page.fill('#si-pass', 'anything-at-all');
    await page.getByRole('button', { name: 'Sign in', exact: true }).click();
    await expect(page).toHaveURL(/\/obsidra\/dashboard\//);
    await page.goto('/obsidra/');
    await expect(page.locator('.nav a[href="dashboard/"][data-auth="in"]')).toBeVisible();
    await expect(page.locator('.nav a[href="signin/"]')).toBeHidden();
    const stored = await page.evaluate(() => JSON.stringify(localStorage));
    expect(stored).not.toContain('anything-at-all');
    await page.goto('/obsidra/dashboard/');
    await page.locator('[data-signout]').first().click();
    await expect(page).toHaveURL(/\/obsidra\/$/);
    await expect(page.locator('.nav a[href="signin/"]')).toBeVisible();
  });

  test('forgot password shows where the link went', async ({ page }) => {
    await page.goto('/obsidra/signin/');
    await page.fill('#si-email', 'ines@quillframe.dev');
    await page.getByRole('button', { name: 'Forgot password?' }).click();
    await expect(page.locator('#rs-email')).toHaveValue('ines@quillframe.dev');
    await page.getByRole('button', { name: 'Send reset link' }).click();
    await expect(page.locator('#sent-to')).toHaveText('ines@quillframe.dev');
  });

  test('launching while signed out goes through sign-up and comes back to the same cluster', async ({ page }) => {
    await page.goto('/obsidra/deploy/?gpu=l40s');
    await page.click('#next');
    await page.locator('label.chip', { hasText: '16' }).click();
    await page.click('#next');
    await expect(page.locator('#next')).toHaveText('Sign up to launch');
    await page.click('#next');
    await expect(page).toHaveURL(/\/obsidra\/signup\/\?next=/);
    await page.fill('#su-name', 'Kofi Mensah');
    await page.fill('#su-email', 'kofi@ridgeline.ai');
    await page.fill('#su-pass', 'launch-week-64');
    await page.check('#su-agree');
    await page.getByRole('button', { name: 'Create account' }).click();
    await expect(page.locator('#t-code')).toBeVisible();
    await page.locator('#su-code').pressSequentially('000000');
    await expect(page.locator('#done-go')).toHaveText('Launch your cluster');
    await page.click('#done-go');
    await expect(page).toHaveURL(/\/obsidra\/deploy\//);
    await expect(page.locator('#launch-sub')).toContainText('16 × L40S');
  });

  test('a next link can only point back into this site', async ({ page }) => {
    await page.goto('/obsidra/signin/?next=' + encodeURIComponent('https://example.com/steal'));
    await page.fill('#si-email', 'a@b.co');
    await page.fill('#si-pass', 'x');
    await page.getByRole('button', { name: 'Sign in', exact: true }).click();
    await expect(page).toHaveURL(/\/obsidra\/dashboard\//);
  });
});

test.describe('dashboard console sections', () => {
  test('every sidebar section opens, and a link with #keys opens that section', async ({ page }) => {
    await page.goto('/obsidra/dashboard/');
    for (const [label, title] of [['Volumes', 'Volumes'], ['Usage and billing', 'Usage and billing'], ['API keys', 'API keys'], ['Settings', 'Settings'], ['Clusters', 'h100-07']]) {
      await page.locator('.side nav button', { hasText: label }).click();
      await expect(page.locator('h1')).toHaveText(title);
      await expect(page.locator('.side nav button', { hasText: label })).toHaveAttribute('aria-current', 'page');
    }
    await page.goto('/obsidra/dashboard/#keys');
    await expect(page.locator('h1')).toHaveText('API keys');
  });

  test('billing counts the running cluster live', async ({ page }) => {
    await page.goto('/obsidra/dashboard/#billing');
    const v0 = await page.locator('#b-run').innerText();
    await expect.poll(() => page.locator('#b-run').innerText(), { timeout: 4000 }).not.toBe(v0);
    expect(await page.locator('#b-month').innerText()).toMatch(/^\$3\d\d\.\d\d$/);
  });

  test('create a key, see it once, then revoke it after confirming', async ({ page }) => {
    await page.goto('/obsidra/dashboard/#keys');
    await page.click('#btn-newkey');
    await page.click('#key-make');
    await expect(page.locator('#key-err')).toContainText('Give the key a name');
    await page.fill('#key-name', 'render farm');
    await page.click('#key-make');
    await expect(page.locator('#key-secret')).toHaveText(/^obs_live_[0-9a-f]{32}$/);
    await expect(page.locator('#keys .row')).toHaveCount(3);
    await page.locator('#keys .row', { hasText: 'render-farm' }).getByRole('button', { name: 'Revoke' }).click();
    await page.locator('#dlg-revoke').getByRole('button', { name: 'Keep key' }).click();
    await expect(page.locator('#keys .row')).toHaveCount(3);
    await page.locator('#keys .row', { hasText: 'render-farm' }).getByRole('button', { name: 'Revoke' }).click();
    await page.locator('#dlg-revoke').getByRole('button', { name: 'Revoke key' }).click();
    await expect(page.locator('#keys .row')).toHaveCount(2);
  });

  test('settings: the theme choice applies right away and System clears it', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/obsidra/dashboard/#settings');
    await page.locator('#theme-pick label', { hasText: 'Dark' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await page.locator('#theme-pick label', { hasText: 'System' }).click();
    await expect(page.locator('html')).not.toHaveAttribute('data-theme', /./);
  });

  test('on a phone: no sidebar, tabs at the bottom, cluster first, and every tab works', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/obsidra/dashboard/');
    await expect(page.locator('.side')).toBeHidden();
    await expect(page.locator('.tabs-m')).toBeVisible();
    await expect(page.locator('h1')).toHaveText('h100-07');
    const box = await page.locator('.tabs-m').boundingBox();
    expect(box.y + box.height).toBeGreaterThan(830);
    for (const [label, title] of [['Volumes', 'Volumes'], ['Billing', 'Usage and billing'], ['Keys', 'API keys'], ['Settings', 'Settings'], ['Clusters', 'h100-07']]) {
      await page.locator('.tabs-m button', { hasText: label }).click();
      await expect(page.locator('h1')).toHaveText(title);
    }
    await page.locator('.mbar-me').click();
    await expect(page.locator('h1')).toHaveText('Settings');
    for (const b of await page.locator('.tabs-m button').all()) expect((await b.boundingBox()).height).toBeGreaterThanOrEqual(44);
  });
});

test('GPU tiles always fill their rows', async ({ page }) => {
  await page.goto('/obsidra/dashboard/');
  for (const width of [390, 900, 1360]) {
    await page.setViewportSize({ width, height: 900 });
    const cols = await page.locator('#gpus').evaluate((g) => getComputedStyle(g).gridTemplateColumns.split(' ').length);
    expect(8 % cols, `${cols} per row at ${width}px`).toBe(0);
  }
});
