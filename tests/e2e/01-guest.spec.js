// @ts-check
const { test, expect } = require('@playwright/test');
const { BASE } = require('./helpers');

test.describe('Guest (unauthenticated)', () => {
  test('homepage loads', async ({ page }) => {
    const resp = await page.goto(BASE + '/');
    expect(resp?.status()).toBe(200);
    await expect(page).toHaveTitle(/AgroWiki/);
    await expect(page.locator('h1, .hero-title, .page-title').first()).toBeVisible();
  });

  test('wiki index loads', async ({ page }) => {
    const resp = await page.goto(BASE + '/wiki');
    expect(resp?.status()).toBe(200);
    await expect(page).toHaveTitle(/AgroWiki/);
    await expect(page.getByRole('heading').first()).toBeVisible();
  });

  test('/wiki/articles/new redirects to login', async ({ page }) => {
    await page.goto(BASE + '/wiki/articles/new');
    await expect(page).toHaveURL(/login/);
  });

  test('store loads', async ({ page }) => {
    const resp = await page.goto(BASE + '/store');
    expect(resp?.status()).toBe(200);
    await expect(page.getByRole('heading').first()).toBeVisible();
  });

  test('/cart redirects to login', async ({ page }) => {
    await page.goto(BASE + '/cart');
    await expect(page).toHaveURL(/login/);
  });

  test('login page renders form', async ({ page }) => {
    await page.goto(BASE + '/login');
    await expect(page.locator('form[action="/login"] input[type="email"]')).toBeVisible();
    await expect(page.locator('form[action="/login"] input[name="password"]')).toBeVisible();
    await expect(page.getByRole('button', { name: /войти|вход|sign/i })).toBeVisible();
  });

  test('register page renders form', async ({ page }) => {
    const resp = await page.goto(BASE + '/register');
    expect(resp?.status()).toBe(200);
    await expect(page.locator('form[action="/register"] input[type="email"]')).toBeVisible();
  });

  test('suppliers/apply page renders', async ({ page }) => {
    const resp = await page.goto(BASE + '/suppliers/apply');
    expect(resp?.status()).toBe(200);
    await expect(page.getByRole('heading').first()).toBeVisible();
  });

  test('dashboard redirects to login', async ({ page }) => {
    await page.goto(BASE + '/dashboard');
    await expect(page).toHaveURL(/login/);
  });

  test('editor redirects to login', async ({ page }) => {
    await page.goto(BASE + '/editor');
    await expect(page).toHaveURL(/login/);
  });

  test('admin redirects to login', async ({ page }) => {
    await page.goto(BASE + '/admin');
    await expect(page).toHaveURL(/login/);
  });
});
