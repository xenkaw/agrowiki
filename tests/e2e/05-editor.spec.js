// @ts-check
const { test, expect } = require('@playwright/test');
const { BASE, loginEditor } = require('./helpers');

test.describe('Editor role', () => {
  test.beforeEach(async ({ page }) => {
    await loginEditor(page);
  });

  test('editor dashboard loads with status tabs', async ({ page }) => {
    const resp = await page.goto(BASE + '/editor');
    expect(resp?.status()).toBe(200);
    await expect(page.getByRole('heading', { name: /материал|редак/i }).first()).toBeVisible();
    // Status tabs
    await expect(page.locator('a[href="/editor"]').first()).toBeVisible();
    await expect(page.locator('a[href*="status=draft"]').first()).toBeVisible();
    await expect(page.locator('a[href*="status=published"]').first()).toBeVisible();
  });

  test('editor status filter tabs work', async ({ page }) => {
    for (const status of ['draft', 'pending', 'published', 'hidden', 'rejected']) {
      const resp = await page.goto(`${BASE}/editor?status=${status}`);
      expect(resp?.status()).toBe(200);
    }
  });

  test('new article form loads with all fields', async ({ page }) => {
    const resp = await page.goto(BASE + '/editor/articles/new');
    expect(resp?.status()).toBe(200);
    await expect(page.locator('select[name="category_id"]')).toBeVisible();
    await expect(page.locator('input[name="title"]')).toBeVisible();
    await expect(page.locator('textarea[name="summary"]')).toBeVisible();
    await expect(page.locator('textarea[name="gallery_urls"]')).toBeVisible();
    await expect(page.locator('input[name="video_url"]')).toBeVisible();
    await expect(page.locator('#editor-area')).toBeVisible();
    await expect(page.locator('input[name="source_title"]')).toBeVisible();
    await expect(page.locator('button[onclick*="publish"]')).toBeVisible();
  });

  test('create draft article', async ({ page }) => {
    await page.goto(BASE + '/editor/articles/new');
    await page.selectOption('select[name="category_id"]', { index: 0 });
    await page.fill('input[name="title"]', 'Тест статья playwright ' + Date.now());
    await page.fill('textarea[name="summary"]', 'Краткое описание тестовой статьи для проверки работы формы создания');
    // Set content via hidden textarea (Quill not available in test browser easily)
    await page.evaluate(() => {
      const hidden = document.getElementById('content-hidden');
      if (hidden) hidden.value = '<p>Тестовый контент статьи достаточной длины для валидации</p>';
    });
    await page.locator('button[onclick*="draft"]').click();
    await page.waitForURL(/editor\/articles\/\d+\/edit/, { timeout: 10000 });
    expect(page.url()).toMatch(/editor\/articles\/\d+\/edit/);
  });

  test('edit form loads for existing article', async ({ page }) => {
    await page.goto(BASE + '/editor');
    // Use $= (ends with) to avoid matching /editor/articles/new which contains "/edit" as substring of "editor"
    const editLink = page.locator('a[href$="/edit"]').first();
    if (await editLink.count() === 0) return;
    await editLink.click();
    await page.waitForLoadState('networkidle');
    await expect(page.locator('input[name="title"]')).toBeVisible();
    const titleVal = await page.locator('input[name="title"]').inputValue();
    expect(titleVal.length).toBeGreaterThan(0);
  });

  test('preview page loads', async ({ page }) => {
    await page.goto(BASE + '/editor');
    const previewLink = page.locator('a[href*="/editor/articles/"][href*="preview"]').first();
    if (await previewLink.count() === 0) return;
    const href = await previewLink.getAttribute('href');
    if (!href) return;
    // Preview links open target="_blank"; navigate directly instead of clicking
    const resp = await page.goto(BASE + href);
    expect(resp?.status()).toBe(200);
    expect(page.url()).toMatch(/preview/);
    await expect(page.getByRole('heading').first()).toBeVisible();
  });

  test('versions page loads', async ({ page }) => {
    await page.goto(BASE + '/editor');
    const editLink = page.locator('a[href$="/edit"]').first();
    if (await editLink.count() === 0) return;
    const href = await editLink.getAttribute('href');
    const id = href?.match(/\/editor\/articles\/(\d+)/)?.[1];
    if (!id) return;
    const resp = await page.goto(`${BASE}/editor/articles/${id}/versions`);
    expect(resp?.status()).toBe(200);
    await expect(page.locator('table')).toBeVisible();
  });

  test('moderation queue is accessible', async ({ page }) => {
    const resp = await page.goto(BASE + '/moderation');
    expect(resp?.status()).toBe(200);
    await expect(page.getByRole('heading').first()).toBeVisible();
  });

  test('editor cannot access /admin', async ({ page }) => {
    await page.goto(BASE + '/admin');
    const title = await page.title();
    expect(title).not.toMatch(/Администр/);
  });
});
