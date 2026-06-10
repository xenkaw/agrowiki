// @ts-check
const { test, expect } = require('@playwright/test');
const { BASE, loginFarmer } = require('./helpers');

test.describe('Store & Cart (farmer)', () => {
  test.beforeEach(async ({ page }) => {
    await loginFarmer(page);
  });

  test('store page loads with products or empty state', async ({ page }) => {
    const resp = await page.goto(BASE + '/store');
    expect(resp?.status()).toBe(200);
    await expect(page.getByRole('heading').first()).toBeVisible();
  });

  test('store category filter navigates', async ({ page }) => {
    await page.goto(BASE + '/store');
    const catLink = page.locator('a[href*="category="], a[href*="?cat"]').first();
    if (await catLink.count() > 0) {
      await catLink.click();
      await page.waitForLoadState('networkidle');
      expect(page.url()).toMatch(/store/);
    }
  });

  test('add to cart works', async ({ page }) => {
    await page.goto(BASE + '/store');
    // Target only add-to-cart buttons (inside forms posting to /store/cart/:id)
    const addBtn = page.locator('form[action*="/store/cart"] button[type="submit"]').first();
    if (await addBtn.count() === 0) {
      test.skip(); // no products
      return;
    }
    await addBtn.click();
    await page.waitForLoadState('networkidle');
    // Should redirect back to store or cart
    expect(page.url()).toMatch(/store|cart/);
  });

  test('cart page loads', async ({ page }) => {
    const resp = await page.goto(BASE + '/cart');
    expect(resp?.status()).toBe(200);
    await expect(page.getByRole('heading').first()).toBeVisible();
  });

  test('orders page loads', async ({ page }) => {
    const resp = await page.goto(BASE + '/orders');
    expect(resp?.status()).toBe(200);
    await expect(page.getByRole('heading').first()).toBeVisible();
  });

  test('product page loads', async ({ page }) => {
    await page.goto(BASE + '/store');
    const productLink = page.locator('a[href*="/store/products/"]').first();
    if (await productLink.count() === 0) return;
    await productLink.click();
    await page.waitForLoadState('networkidle');
    await expect(page.getByRole('heading').first()).toBeVisible();
  });
});
