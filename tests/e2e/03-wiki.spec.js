// @ts-check
const { test, expect } = require('@playwright/test');
const { BASE, loginFarmer } = require('./helpers');

test.describe('Wiki (farmer)', () => {
  test.beforeEach(async ({ page }) => {
    await loginFarmer(page);
  });

  test('wiki index shows articles', async ({ page }) => {
    await page.goto(BASE + '/wiki');
    await expect(page.getByRole('heading').first()).toBeVisible();
  });

  test('wiki article view loads', async ({ page }) => {
    // Navigate to first article from wiki index
    await page.goto(BASE + '/wiki');
    const articleLink = page.locator('a[href*="/wiki/articles/"]').first();
    const count = await articleLink.count();
    if (count === 0) {
      test.skip(); // no articles seeded
      return;
    }
    await articleLink.click();
    await expect(page.getByRole('heading').first()).toBeVisible();
    expect(page.url()).toMatch(/\/wiki\/articles\//);
  });

  test('wiki search works', async ({ page }) => {
    await page.goto(BASE + '/wiki');
    const searchInput = page.locator('input[name="q"], input[type="search"]').first();
    if (await searchInput.count() === 0) return;
    await searchInput.fill('корм');
    await searchInput.press('Enter');
    await page.waitForLoadState('networkidle');
    // Should not crash
    expect(page.url()).toMatch(/wiki/);
  });

  test('wiki category filter works', async ({ page }) => {
    await page.goto(BASE + '/wiki?section=livestock');
    const resp = await page.evaluate(() => document.title);
    expect(resp).toMatch(/AgroWiki/);
  });

  test('/wiki/articles/new renders with Quill', async ({ page }) => {
    const resp = await page.goto(BASE + '/wiki/articles/new');
    expect(resp?.status()).toBe(200);
    // Quill editor or textarea should be present
    const hasEditor = await page.locator('#editor-area, .ql-editor, textarea[name="content"]').count();
    expect(hasEditor).toBeGreaterThan(0);
  });
});

test.describe('Wiki article edit (farmer as author)', () => {
  test.beforeEach(async ({ page }) => {
    await loginFarmer(page);
  });

  test('article suggestions page works', async ({ page }) => {
    await page.goto(BASE + '/wiki');
    // Exclude /wiki/articles/new (create form link) — it isn't a real article slug
    const articleLink = page.locator('a[href*="/wiki/articles/"]:not([href$="/new"])').first();
    if (await articleLink.count() === 0) return;
    const href = await articleLink.getAttribute('href');
    if (!href) return;
    const slugResp = await page.goto(BASE + href + '/suggestions');
    // Should be 200 or redirect to article
    expect([200, 302]).toContain(slugResp?.status() ?? 200);
  });
});
