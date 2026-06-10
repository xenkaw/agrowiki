// @ts-check
const { test, expect } = require('@playwright/test');
const { BASE, loginSupplier } = require('./helpers');

test.describe('Supplier role', () => {
  test.beforeEach(async ({ page }) => {
    await loginSupplier(page);
  });

  test('supplier products page loads', async ({ page }) => {
    const resp = await page.goto(BASE + '/supplier/products');
    expect(resp?.status()).toBe(200);
    await expect(page.getByRole('heading').first()).toBeVisible();
  });

  test('profile loads', async ({ page }) => {
    const resp = await page.goto(BASE + '/profile');
    expect(resp?.status()).toBe(200);
  });

  test('store loads', async ({ page }) => {
    const resp = await page.goto(BASE + '/store');
    expect(resp?.status()).toBe(200);
  });

  test('supplier cannot access /admin', async ({ page }) => {
    await page.goto(BASE + '/admin');
    const title = await page.title();
    expect(title).not.toMatch(/Администр/);
  });

  test('supplier cannot access /editor', async ({ page }) => {
    await page.goto(BASE + '/editor');
    const title = await page.title();
    expect(title).not.toMatch(/Редакция/);
  });
});
