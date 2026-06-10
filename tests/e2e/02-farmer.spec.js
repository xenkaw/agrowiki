// @ts-check
const { test, expect } = require('@playwright/test');
const { BASE, loginFarmer } = require('./helpers');

test.describe('Farmer role', () => {
  test.beforeEach(async ({ page }) => {
    await loginFarmer(page);
  });

  test('dashboard loads', async ({ page }) => {
    await page.goto(BASE + '/dashboard');
    expect(await page.locator('h1, .page-title').first().isVisible()).toBeTruthy();
  });

  test('animals list loads', async ({ page }) => {
    const resp = await page.goto(BASE + '/animals');
    expect(resp?.status()).toBe(200);
    await expect(page.getByRole('heading').first()).toBeVisible();
  });

  test('fields list loads', async ({ page }) => {
    const resp = await page.goto(BASE + '/fields');
    expect(resp?.status()).toBe(200);
    await expect(page.getByRole('heading').first()).toBeVisible();
  });

  test('recommendations loads', async ({ page }) => {
    const resp = await page.goto(BASE + '/recommendations');
    expect(resp?.status()).toBe(200);
    await expect(page.getByRole('heading').first()).toBeVisible();
  });

  test('store loads', async ({ page }) => {
    const resp = await page.goto(BASE + '/store');
    expect(resp?.status()).toBe(200);
    await expect(page.getByRole('heading').first()).toBeVisible();
  });

  test('cart loads', async ({ page }) => {
    const resp = await page.goto(BASE + '/cart');
    expect(resp?.status()).toBe(200);
    await expect(page.getByRole('heading').first()).toBeVisible();
  });

  test('profile loads', async ({ page }) => {
    const resp = await page.goto(BASE + '/profile');
    expect(resp?.status()).toBe(200);
    await expect(page.getByRole('heading').first()).toBeVisible();
  });

  test('orders list loads', async ({ page }) => {
    const resp = await page.goto(BASE + '/orders');
    expect(resp?.status()).toBe(200);
    await expect(page.getByRole('heading').first()).toBeVisible();
  });

  test('wiki is accessible', async ({ page }) => {
    const resp = await page.goto(BASE + '/wiki');
    expect(resp?.status()).toBe(200);
  });

  test('editor is forbidden (403 or redirects)', async ({ page }) => {
    await page.goto(BASE + '/editor');
    const url = page.url();
    const title = await page.title();
    // Should NOT have "Редакция" in title (i.e. not allowed in)
    expect(title).not.toMatch(/Редакция/);
  });

  test('admin is forbidden', async ({ page }) => {
    await page.goto(BASE + '/admin');
    const title = await page.title();
    expect(title).not.toMatch(/Администр/);
  });

  test('no console JS errors on dashboard', async ({ page }) => {
    const errors = [];
    page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
    await page.goto(BASE + '/dashboard');
    await page.waitForLoadState('networkidle');
    const criticalErrors = errors.filter(e =>
      !e.includes('favicon') && !e.includes('net::ERR') && !e.includes('fonts.googleapis')
    );
    expect(criticalErrors).toHaveLength(0);
  });
});
