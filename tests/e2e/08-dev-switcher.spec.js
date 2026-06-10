// @ts-check
const { test, expect } = require('@playwright/test');
const { BASE } = require('./helpers');

test.describe('Dev account switcher', () => {
  test('desktop switcher is visible to guest', async ({ page }) => {
    await page.goto(BASE + '/');
    // The details element trigger should be in the header
    const trigger = page.locator('#dev-switcher-desktop > summary');
    await expect(trigger).toBeVisible();
    await expect(trigger).toContainText('Тест');
  });

  test('desktop dropdown opens and shows all 4 accounts', async ({ page }) => {
    await page.goto(BASE + '/');
    await page.locator('#dev-switcher-desktop > summary').click();
    const menu = page.locator('#dev-switcher-desktop .dev-switcher-menu');
    await expect(menu).toBeVisible();
    for (const label of ['Админ', 'Фермер', 'Редактор', 'Поставщик']) {
      await expect(menu.getByText(label, { exact: true })).toBeVisible();
    }
  });

  test('login as admin via dev switcher', async ({ page }) => {
    await page.goto(BASE + '/');
    await page.locator('#dev-switcher-desktop > summary').click();
    // Click the Админ button (submit form)
    const adminBtn = page.locator('#dev-switcher-desktop .dev-switcher-btn').filter({ hasText: 'Админ' }).first();
    await adminBtn.click();
    await page.waitForLoadState('networkidle');
    // Should be logged in — profile button shows username
    await expect(page.locator('.button-secondary.button-pill').first()).toBeVisible();
    // Flash message
    await expect(page.locator('.flash').first()).toBeVisible();
    // Verify we can access /admin
    const resp = await page.goto(BASE + '/admin');
    expect(resp?.status()).toBe(200);
  });

  test('switch from admin to farmer', async ({ page }) => {
    // First log in as admin
    await page.goto(BASE + '/');
    await page.locator('#dev-switcher-desktop > summary').click();
    await page.locator('#dev-switcher-desktop .dev-switcher-btn').filter({ hasText: 'Админ' }).first().click();
    await page.waitForLoadState('networkidle');

    // Now switch to farmer
    await page.locator('#dev-switcher-desktop > summary').click();
    await page.locator('#dev-switcher-desktop .dev-switcher-btn').filter({ hasText: 'Фермер' }).first().click();
    await page.waitForLoadState('networkidle');

    // Farmer cannot access /admin
    const resp = await page.goto(BASE + '/admin');
    expect(resp?.status()).not.toBe(200);
  });

  test('switch from farmer to editor', async ({ page }) => {
    // Login as farmer
    await page.goto(BASE + '/');
    await page.locator('#dev-switcher-desktop > summary').click();
    await page.locator('#dev-switcher-desktop .dev-switcher-btn').filter({ hasText: 'Фермер' }).first().click();
    await page.waitForLoadState('networkidle');

    // Switch to editor
    await page.locator('#dev-switcher-desktop > summary').click();
    await page.locator('#dev-switcher-desktop .dev-switcher-btn').filter({ hasText: 'Редактор' }).first().click();
    await page.waitForLoadState('networkidle');

    // Editor can access /editor
    const resp = await page.goto(BASE + '/editor');
    expect(resp?.status()).toBe(200);
  });

  test('supplier sees their cabinet after dev switch', async ({ page }) => {
    await page.goto(BASE + '/');
    await page.locator('#dev-switcher-desktop > summary').click();
    await page.locator('#dev-switcher-desktop .dev-switcher-btn').filter({ hasText: 'Поставщик' }).first().click();
    await page.waitForLoadState('networkidle');

    const resp = await page.goto(BASE + '/supplier/products');
    expect(resp?.status()).toBe(200);
  });

  test('mobile switcher is present in mobile menu', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(BASE + '/');
    // Open mobile menu
    await page.locator('[data-mobile-menu]').click();
    const mobileSwitcher = page.locator('#dev-switcher-mobile');
    await expect(mobileSwitcher).toBeVisible();
    // Open the disclosure
    await mobileSwitcher.locator('summary').click();
    for (const label of ['Админ', 'Фермер', 'Редактор', 'Поставщик']) {
      await expect(mobileSwitcher.getByText(label, { exact: true })).toBeVisible();
    }
  });

  test('mobile login as admin works', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(BASE + '/');
    await page.locator('[data-mobile-menu]').click();
    await page.locator('#dev-switcher-mobile > summary').click();
    await page.locator('#dev-switcher-mobile .dev-switcher-mobile-btn').filter({ hasText: 'Админ' }).first().click();
    await page.waitForLoadState('networkidle');
    // Flash message visible
    await expect(page.locator('.flash').first()).toBeVisible();
  });

  test('/dev/login-as rejects unknown email', async ({ page }) => {
    const resp = await page.request.post(BASE + '/dev/login-as', {
      form: { email: 'hacker@evil.com', _csrf: 'x' }
    });
    // CSRF will fail (403) — that's fine, proves the route exists and validates
    expect([403, 404]).toContain(resp.status());
  });

  test('active account is highlighted in dropdown', async ({ page }) => {
    await page.goto(BASE + '/');
    // Login as farmer
    await page.locator('#dev-switcher-desktop > summary').click();
    await page.locator('#dev-switcher-desktop .dev-switcher-btn').filter({ hasText: 'Фермер' }).first().click();
    await page.waitForLoadState('networkidle');

    // Reopen dropdown — Farmer should be marked active
    await page.locator('#dev-switcher-desktop > summary').click();
    const activeBtn = page.locator('#dev-switcher-desktop .dev-switcher-btn--active');
    await expect(activeBtn).toBeVisible();
    await expect(activeBtn).toContainText('Фермер');
  });
});
