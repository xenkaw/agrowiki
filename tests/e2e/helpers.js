// @ts-check

const BASE = 'http://localhost:3000';

async function login(page, email, password) {
  await page.goto(`${BASE}/login`);
  await page.fill('form[action="/login"] input[type="email"]', email);
  await page.fill('form[action="/login"] input[name="password"]', password);
  await page.locator('form[action="/login"] button[type="submit"]').click();
  await page.waitForURL(/dashboard|supplier|editor/, { timeout: 8000 });
}

async function loginFarmer(page)   { await login(page, 'farmer@agrowiki.local',   'farmer123'); }
async function loginEditor(page)   { await login(page, 'editor@agrowiki.local',   'editor123'); }
async function loginSupplier(page) { await login(page, 'supplier@agrowiki.local', 'supplier123'); }
async function loginAdmin(page)    { await login(page, 'admin@agrowiki.local',     'admin123'); }

async function expectPage(page, url, expectedStatus) {
  const resp = await page.goto(url);
  return resp?.status() ?? 0;
}

module.exports = { BASE, login, loginFarmer, loginEditor, loginSupplier, loginAdmin, expectPage };
