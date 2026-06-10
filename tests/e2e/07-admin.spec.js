// @ts-check
const { test, expect } = require('@playwright/test');
const { BASE, loginAdmin } = require('./helpers');

const adminRoutes = [
  ['/admin',                    'Администр'],
  ['/admin/users',              'Пользовател'],
  ['/admin/articles',           'Материал'],
  ['/admin/products',           'Товар'],
  ['/admin/orders',             'Заказ'],
  ['/admin/suppliers',          'Поставщик'],
  ['/admin/settings',           'Настройки'],
  ['/admin/audit',              'Аудит'],
  ['/admin/categories',         'Раздел'],
  ['/admin/livestock',          'Животн'],
  ['/admin/fields',             'Пол'],
  ['/admin/reports',            'Жалоб'],
  ['/admin/reference',          'Справочник'],
  ['/admin/dictionaries',       'Словар'],
  ['/moderation',               'Модерац'],
];

test.describe('Admin role', () => {
  test.beforeEach(async ({ page }) => {
    await loginAdmin(page);
  });

  for (const [route, titleFragment] of adminRoutes) {
    test(`${route} loads (200)`, async ({ page }) => {
      const resp = await page.goto(BASE + route);
      expect(resp?.status()).toBe(200);
      const heading = await page.locator('h1, h2, h3, .page-title').first().textContent();
      // Page should render a meaningful heading, not an error page
      expect(heading?.length ?? 0).toBeGreaterThan(0);
    });
  }

  test('admin can access editor', async ({ page }) => {
    const resp = await page.goto(BASE + '/editor');
    expect(resp?.status()).toBe(200);
    await expect(page.locator('.page-title, h1').first()).toBeVisible();
  });

  test('admin dashboard stat tiles visible', async ({ page }) => {
    await page.goto(BASE + '/admin');
    // Should have at least one stat tile or table
    const tiles = await page.locator('.stat-tile, .card, table').count();
    expect(tiles).toBeGreaterThan(0);
  });

  test('user list has table', async ({ page }) => {
    await page.goto(BASE + '/admin/users');
    await expect(page.locator('table')).toBeVisible();
  });

  test('audit log has table', async ({ page }) => {
    await page.goto(BASE + '/admin/audit');
    await expect(page.locator('table')).toBeVisible();
  });

  test('admin settings renders form', async ({ page }) => {
    await page.goto(BASE + '/admin/settings');
    await expect(page.locator('form[action*="/admin/settings"]')).toBeVisible();
  });

  test('no console errors on /admin', async ({ page }) => {
    const errors = [];
    page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
    await page.goto(BASE + '/admin');
    await page.waitForLoadState('networkidle');
    const critical = errors.filter(e =>
      !e.includes('favicon') && !e.includes('net::ERR') && !e.includes('fonts.googleapis')
    );
    expect(critical).toHaveLength(0);
  });
});
