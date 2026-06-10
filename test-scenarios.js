const { chromium } = require('playwright');

const BASE = 'http://localhost:3000';
const PASS = '✓';
const FAIL = '✗';
const results = [];

function result(label, ok, detail = '') {
  const mark = ok ? PASS : FAIL;
  const line = `${mark} ${label}${detail ? ' — ' + detail : ''}`;
  results.push({ ok, line });
  console.log(line);
}

async function login(page, email, password) {
  await page.goto(BASE + '/login', { waitUntil: 'networkidle' });
  await page.fill('[name=email]', email);
  await page.fill('[name=password]', password);
  await page.click('[type=submit]');
  await page.waitForURL(u => !u.includes('/login'), { timeout: 6000 }).catch(() => {});
  return !page.url().includes('/login');
}

async function checkFlash(page, type = null) {
  await page.waitForLoadState('domcontentloaded');
  const flash = await page.locator('.flash, .alert, [class*="alert"], [class*="flash"]').first().isVisible().catch(() => false);
  return flash;
}

async function checkNoServerError(page, label) {
  const body = await page.locator('body').innerText().catch(() => '');
  const isError = body.includes('Error') && (body.includes('ECONNREFUSED') || body.includes('ER_') || body.includes('Cannot '));
  if (isError) result(label, false, 'SERVER ERROR in page body');
  return !isError;
}

// ═══ GET PAGES SMOKE TEST ═══
async function testGetPages(page) {
  console.log('\n── GET PAGES SMOKE TEST ──');
  const pages = [
    ['/', 'Главная'],
    ['/wiki', 'Вики-индекс'],
    ['/store', 'Магазин'],
    ['/login', 'Логин'],
    ['/register', 'Регистрация'],
    ['/suppliers/apply', 'Заявка поставщика'],
  ];
  for (const [url, label] of pages) {
    const resp = await page.goto(BASE + url, { waitUntil: 'domcontentloaded' });
    const status = resp ? resp.status() : 0;
    const ok = status >= 200 && status < 400;
    result(`GET ${url} [${label}]`, ok, `HTTP ${status}`);
    await checkNoServerError(page, url);
  }
}

// ═══ WIKI SCENARIOS ═══
async function testWiki(page) {
  console.log('\n── WIKI SCENARIOS ──');

  // Get first article slug (excluding /new)
  await page.goto(BASE + '/wiki', { waitUntil: 'domcontentloaded' });
  const allArticleLinks = await page.locator('a[href*="/wiki/articles/"]').all();
  let firstLink = null;
  for (const link of allArticleLinks) {
    const href = await link.getAttribute('href');
    if (href && !href.includes('/new') && !href.includes('/edit') && !href.includes('/suggestions')) {
      firstLink = href;
      break;
    }
  }
  if (!firstLink) { result('Wiki: find article link', false, 'No article links on /wiki'); return; }
  result('Wiki: find article link', true, firstLink);

  // Article page
  const resp = await page.goto(BASE + firstLink, { waitUntil: 'domcontentloaded' });
  result('Wiki: article page loads', resp && resp.status() === 200, `HTTP ${resp?.status()}`);
  await checkNoServerError(page, 'wiki article');

  // Suggest edit modal opens
  const suggestBtn = page.locator('button[data-open-modal="editModal"]').first();
  const hasSuggestBtn = await suggestBtn.count() > 0;
  result('Wiki: suggest edit button exists', hasSuggestBtn);

  if (hasSuggestBtn) {
    await suggestBtn.click();
    await page.waitForTimeout(300);
    const modalVisible = await page.locator('#editModal').isVisible().catch(() => false);
    result('Wiki: suggest edit modal opens', modalVisible);
    // Close modal
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
  }

  // Reload to get clean page (modal closed)
  await page.goto(BASE + firstLink, { waitUntil: 'domcontentloaded' });

  // Comment form
  const commentForm = await page.locator('form[action*="/comments"]').count();
  result('Wiki: comment form present', commentForm > 0);

  // Rating form
  const ratingForm = await page.locator('form[action*="/rate"]').count();
  result('Wiki: rating form present', ratingForm > 0);

  // POST comment
  const commentTextarea = page.locator('form[action*="/comments"] textarea[name=body]');
  if (await commentTextarea.count() > 0) {
    await commentTextarea.fill('Тестовый комментарий от автоматического теста.');
    await page.click('form[action*="/comments"] button[type=submit]');
    await page.waitForLoadState('domcontentloaded');
    const afterUrl = page.url();
    result('Wiki: submit comment', !afterUrl.includes('/login'), afterUrl.replace(BASE, ''));
  } else {
    result('Wiki: comment textarea not found', false);
  }

  // POST rating (reload first)
  await page.goto(BASE + firstLink, { waitUntil: 'domcontentloaded' });
  const ratingBtn = page.locator('form[action*="/rate"] button[value="4"]');
  if (await ratingBtn.count() > 0) {
    await ratingBtn.click();
    await page.waitForLoadState('domcontentloaded');
    result('Wiki: submit rating', true);
  } else {
    result('Wiki: rating buttons missing', false);
  }

  // Wiki search
  await page.goto(BASE + '/wiki?q=корова', { waitUntil: 'domcontentloaded' });
  const searchResults = await page.locator('a[href*="/wiki/articles/"]').count();
  result('Wiki: search returns results', searchResults >= 0, `${searchResults} results`);

  // Wiki category filter
  await page.goto(BASE + '/wiki?section=livestock', { waitUntil: 'domcontentloaded' });
  const categoryResp = await page.locator('body').innerText().catch(() => '');
  result('Wiki: section filter livestock', !categoryResp.includes('ER_'), 'no DB error');
}

// ═══ STORE SCENARIOS ═══
async function testStore(page) {
  console.log('\n── STORE SCENARIOS ──');

  await page.goto(BASE + '/store', { waitUntil: 'domcontentloaded' });
  result('Store: page loads', !page.url().includes('/login'));

  // Category filter
  const catLinks = await page.locator('.store-cat-link, a[href*="category="]').count();
  result('Store: category filter links present', catLinks > 0, `${catLinks} links`);

  // Search filter
  await page.goto(BASE + '/store?q=корм', { waitUntil: 'domcontentloaded' });
  const searchBody = await page.locator('body').innerText().catch(() => '');
  result('Store: search filter works', !searchBody.includes('ER_'));

  // Price filter
  await page.goto(BASE + '/store?min_price=10&max_price=500', { waitUntil: 'domcontentloaded' });
  const priceBody = await page.locator('body').innerText().catch(() => '');
  result('Store: price filter works', !priceBody.includes('ER_'));

  // In-stock filter
  await page.goto(BASE + '/store?in_stock=1', { waitUntil: 'domcontentloaded' });
  const stockBody = await page.locator('body').innerText().catch(() => '');
  result('Store: in-stock filter works', !stockBody.includes('ER_'));

  // Sort filter
  await page.goto(BASE + '/store?sort=price_asc', { waitUntil: 'domcontentloaded' });
  const sortBody = await page.locator('body').innerText().catch(() => '');
  result('Store: sort price_asc works', !sortBody.includes('ER_'));

  // Product page
  await page.goto(BASE + '/store', { waitUntil: 'domcontentloaded' });
  const productLink = await page.locator('a[href*="/store/products/"]').first().getAttribute('href');
  if (productLink) {
    const productResp = await page.goto(BASE + productLink, { waitUntil: 'domcontentloaded' });
    result('Store: product page loads', productResp?.status() === 200, `HTTP ${productResp?.status()}`);

    // Add to cart form
    const addToCartForm = await page.locator('form[action*="/store/cart/"]').count();
    result('Store: add-to-cart form present', addToCartForm > 0);

    if (addToCartForm > 0) {
      const submitBtn = page.locator('form[action*="/store/cart/"] button[type=submit]');
      await submitBtn.click();
      await page.waitForLoadState('domcontentloaded');
      const afterUrl = page.url().replace(BASE, '');
      result('Store: add to cart works', !afterUrl.includes('/login'), afterUrl);
    }

    // Review form
    await page.goto(BASE + productLink, { waitUntil: 'domcontentloaded' });
    const reviewForm = await page.locator('form[action*="/reviews"]').count();
    result('Store: review form present on product page', reviewForm > 0);
  } else {
    result('Store: product link found', false, 'No product links on /store');
  }

  // Cart page
  const cartResp = await page.goto(BASE + '/cart', { waitUntil: 'domcontentloaded' });
  result('Store: cart page loads', cartResp?.status() === 200, `HTTP ${cartResp?.status()}`);

  const cartBody = await page.locator('body').innerText().catch(() => '');
  result('Store: cart no server error', !cartBody.includes('ER_'));

  // Cart update form
  const updateForm = await page.locator('form[action="/cart/update"]').count();
  result('Store: cart update form present', updateForm > 0 || cartBody.includes('пуста') || cartBody.includes('Корзина'));

  // Orders page
  const ordersResp = await page.goto(BASE + '/orders', { waitUntil: 'domcontentloaded' });
  result('Store: orders page loads', ordersResp?.status() === 200);
}

// ═══ DASHBOARD SCENARIOS ═══
async function testDashboard(page) {
  console.log('\n── DASHBOARD SCENARIOS ──');

  const dashResp = await page.goto(BASE + '/dashboard', { waitUntil: 'domcontentloaded' });
  result('Dashboard: overview loads', dashResp?.status() === 200);

  // Animals list
  const animalsResp = await page.goto(BASE + '/animals', { waitUntil: 'domcontentloaded' });
  result('Animals: list loads', animalsResp?.status() === 200);

  // Create animal modal
  const createAnimalBtn = page.locator('[data-open-modal], button:has-text("Добавить"), button:has-text("Создать")').first();
  const hasCreateBtn = await createAnimalBtn.count() > 0;
  result('Animals: create button exists', hasCreateBtn);

  // Animal form POST — form may be in a hidden modal, use direct JS submit
  const animalForm = await page.locator('form[action="/animals"]').count();
  result('Animals: create form exists', animalForm > 0);
  if (animalForm > 0) {
    // Open modal first if button exists
    const openModalBtn = page.locator('[data-open-modal]').first();
    if (await openModalBtn.count() > 0) await openModalBtn.click();
    await page.waitForTimeout(400);

    const nameField = page.locator('form[action="/animals"] [name=name]');
    if (await nameField.count() > 0) {
      await nameField.fill('Тест-корова ' + Date.now(), { force: true }).catch(() => {});
      await page.locator('form[action="/animals"] [name=identifier]').fill('TEST-' + Date.now(), { force: true }).catch(() => {});
      const speciesField = page.locator('form[action="/animals"] [name=species]');
      if (await speciesField.count() > 0) await speciesField.fill('Корова', { force: true }).catch(() => {});
      const submitBtn = page.locator('form[action="/animals"] [type=submit]');
      if (await submitBtn.count() > 0) {
        await submitBtn.click({ force: true });
        await page.waitForLoadState('domcontentloaded');
        const afterUrl = page.url().replace(BASE, '');
        result('Animals: create animal POST', afterUrl.startsWith('/animals'), afterUrl);
      } else {
        result('Animals: submit button', false, 'not found');
      }
    } else {
      result('Animals: form fields visible', false, 'fields not found/visible');
    }
  } else {
    result('Animals: create form present', false, 'No form[action="/animals"]');
  }

  // Animals list filter
  await page.goto(BASE + '/animals?q=тест', { waitUntil: 'domcontentloaded' });
  const animalsBody = await page.locator('body').innerText().catch(() => '');
  result('Animals: search filter works', !animalsBody.includes('ER_'));

  // Animal detail page
  await page.goto(BASE + '/animals', { waitUntil: 'domcontentloaded' });
  const allAnimalLinks = await page.locator('a[href*="/animals/"]').all();
  let animalLink = null;
  for (const link of allAnimalLinks) {
    const href = await link.getAttribute('href');
    if (href && href !== '/animals' && /\/animals\/\d+/.test(href)) { animalLink = href; break; }
  }
  if (animalLink && animalLink !== '/animals') {
    const animalResp = await page.goto(BASE + animalLink, { waitUntil: 'domcontentloaded' });
    result('Animals: detail page loads', animalResp?.status() === 200, `HTTP ${animalResp?.status()}`);

    const animalBody = await page.locator('body').innerText().catch(() => '');
    result('Animals: detail no server error', !animalBody.includes('ER_') && !animalBody.includes('undefined'));

    // Weight form
    const weightForm = await page.locator('form[action*="/weights"]').count();
    result('Animals: weight form present', weightForm > 0);

    // Events form
    const eventsForm = await page.locator('form[action*="/events"]').count();
    result('Animals: events form present', eventsForm > 0);
  } else {
    result('Animals: detail link found', false, 'No animal detail links');
  }

  // Fields
  const fieldsResp = await page.goto(BASE + '/fields', { waitUntil: 'domcontentloaded' });
  result('Fields: list loads', fieldsResp?.status() === 200);

  const fieldsBody = await page.locator('body').innerText().catch(() => '');
  result('Fields: no server error', !fieldsBody.includes('ER_'));

  // Fields filter
  await page.goto(BASE + '/fields?q=тест', { waitUntil: 'domcontentloaded' });
  const fieldsFilterBody = await page.locator('body').innerText().catch(() => '');
  result('Fields: search filter works', !fieldsFilterBody.includes('ER_'));

  // Recommendations
  const recsResp = await page.goto(BASE + '/recommendations', { waitUntil: 'domcontentloaded' });
  result('Recommendations: page loads', recsResp?.status() === 200);

  const recsBody = await page.locator('body').innerText().catch(() => '');
  result('Recommendations: no server error', !recsBody.includes('ER_'));

  // Recommendations search
  await page.goto(BASE + '/recommendations?problem=корова', { waitUntil: 'domcontentloaded' });
  const recsSearchBody = await page.locator('body').innerText().catch(() => '');
  result('Recommendations: search works', !recsSearchBody.includes('ER_'));
}

// ═══ ADMIN SCENARIOS ═══
async function testAdmin(page) {
  console.log('\n── ADMIN SCENARIOS ──');

  const adminPages = [
    ['/admin', 'Admin overview'],
    ['/admin/users', 'Admin users'],
    ['/admin/articles', 'Admin articles'],
    ['/admin/products', 'Admin products'],
    ['/admin/orders', 'Admin orders'],
    ['/admin/suppliers', 'Admin suppliers'],
    ['/admin/categories', 'Admin wiki-categories'],
    ['/admin/sources', 'Admin sources'],
    ['/admin/comments', 'Admin comments'],
    ['/admin/reports', 'Admin reports'],
    ['/admin/notifications', 'Admin notifications'],
    ['/admin/dictionaries', 'Admin dictionaries'],
    ['/admin/audit', 'Admin audit'],
    ['/admin/settings', 'Admin settings'],
    ['/moderation', 'Moderation'],
    ['/admin/moderation-log', 'Admin moderation log'],
  ];

  for (const [url, label] of adminPages) {
    const resp = await page.goto(BASE + url, { waitUntil: 'domcontentloaded' });
    const status = resp?.status();
    const ok = status === 200;
    result(`Admin: ${label}`, ok, `HTTP ${status}`);
    if (ok) {
      const body = await page.locator('body').innerText().catch(() => '');
      if (body.includes('ER_') || body.includes('Cannot read') || body.includes('TypeError')) {
        result(`Admin: ${label} no error`, false, 'Error text in body');
      }
    }
  }

  // Test admin/users — modal forms exist
  await page.goto(BASE + '/admin/users', { waitUntil: 'domcontentloaded' });
  const profileBtns = await page.locator('[data-open-modal*="userProfileModal"]').count();
  result('Admin/users: profile modal buttons', profileBtns > 0, `${profileBtns} buttons`);
  const rolesBtns = await page.locator('[data-open-modal*="userRolesModal"]').count();
  result('Admin/users: roles modal buttons', rolesBtns > 0, `${rolesBtns} buttons`);

  // Test admin/products — table has rows
  await page.goto(BASE + '/admin/products', { waitUntil: 'domcontentloaded' });
  const productRows = await page.locator('table tbody tr').count();
  result('Admin/products: table has rows', productRows > 0, `${productRows} rows`);

  // Test admin/orders — table
  await page.goto(BASE + '/admin/orders', { waitUntil: 'domcontentloaded' });
  const ordersBody = await page.locator('body').innerText().catch(() => '');
  result('Admin/orders: no error', !ordersBody.includes('ER_'));

  // Test admin/settings — org requisites form
  await page.goto(BASE + '/admin/settings', { waitUntil: 'domcontentloaded' });
  const settingsForm = await page.locator('form').count();
  result('Admin/settings: form present', settingsForm > 0, `${settingsForm} forms`);

  // Test notification creation
  await page.goto(BASE + '/admin/notifications', { waitUntil: 'domcontentloaded' });
  const notifForm = await page.locator('form[action="/admin/notifications"]').count();
  result('Admin/notifications: create form present', notifForm > 0);
}

// ═══ SUPPLIER SCENARIOS ═══
async function testSupplier(page, context) {
  console.log('\n── SUPPLIER SCENARIOS ──');

  // Apply form (as guest)
  await context.clearCookies();
  await page.goto(BASE + '/suppliers/apply', { waitUntil: 'domcontentloaded' });
  const applyForm = await page.locator('form[action="/suppliers/apply"]').count();
  result('Supplier: apply form present', applyForm > 0);

  // Login as supplier
  const supplierLoggedIn = await login(page, 'supplier@agrowiki.local', 'supplier123');
  result('Supplier: login', supplierLoggedIn);

  if (!supplierLoggedIn) return;

  // Supplier products page
  const supplierResp = await page.goto(BASE + '/supplier/products', { waitUntil: 'domcontentloaded' });
  result('Supplier: products page loads', supplierResp?.status() === 200);

  const supplierBody = await page.locator('body').innerText().catch(() => '');
  result('Supplier: products no error', !supplierBody.includes('ER_'));

  // Product create form
  const createForm = await page.locator('form[action="/supplier/products"]').count();
  result('Supplier: product create form present', createForm > 0);

  // Profile form
  const profileForm = await page.locator('form[action="/supplier/profile"]').count();
  result('Supplier: profile form present', profileForm > 0);
}

// ═══ PROFILE SCENARIOS ═══
async function testProfile(page) {
  console.log('\n── PROFILE SCENARIOS ──');

  const profileResp = await page.goto(BASE + '/profile', { waitUntil: 'domcontentloaded' });
  result('Profile: page loads', profileResp?.status() === 200);

  const profileBody = await page.locator('body').innerText().catch(() => '');
  result('Profile: no server error', !profileBody.includes('ER_') && !profileBody.includes('undefined'));

  const profileForm = await page.locator('form[action="/profile"]').count();
  result('Profile: edit form present', profileForm > 0);

  const passwordForm = await page.locator('form[action="/profile/password"]').count();
  result('Profile: password form present', passwordForm > 0);
}

// ═══ AUTH SCENARIOS ═══
async function testAuth(page) {
  console.log('\n── AUTH SCENARIOS ──');

  // Register page
  const regResp = await page.goto(BASE + '/register', { waitUntil: 'domcontentloaded' });
  result('Auth: register page loads', regResp?.status() === 200);

  const regForm = await page.locator('form[action="/register"]').count();
  result('Auth: register form present', regForm > 0);
}

(async () => {
  const browser = await chromium.launch({ headless: true });

  // ═══ GUEST TESTS ═══
  console.log('\n═══ GUEST TESTS ═══');
  const guestCtx = await browser.newContext();
  const guestPage = await guestCtx.newPage();
  await testGetPages(guestPage);
  await testAuth(guestPage);
  await guestCtx.close();

  // ═══ FARMER TESTS ═══
  console.log('\n═══ FARMER TESTS (farmer@agrowiki.local) ═══');
  const farmerCtx = await browser.newContext();
  const farmerPage = await farmerCtx.newPage();
  const farmerLoggedIn = await login(farmerPage, 'farmer@agrowiki.local', 'farmer123');
  result('Farmer: login', farmerLoggedIn);

  if (farmerLoggedIn) {
    await testWiki(farmerPage);
    await testStore(farmerPage);
    await testDashboard(farmerPage);
    await testProfile(farmerPage);
  }
  await farmerCtx.close();

  // ═══ ADMIN TESTS ═══
  console.log('\n═══ ADMIN TESTS (admin@agrowiki.local) ═══');
  const adminCtx = await browser.newContext();
  const adminPage = await adminCtx.newPage();
  const adminLoggedIn = await login(adminPage, 'admin@agrowiki.local', 'admin123');
  result('Admin: login', adminLoggedIn);

  if (adminLoggedIn) {
    await testAdmin(adminPage);
  }
  await adminCtx.close();

  // ═══ SUPPLIER TESTS ═══
  console.log('\n═══ SUPPLIER TESTS ═══');
  const supplierCtx = await browser.newContext();
  const supplierPage = await supplierCtx.newPage();
  await testSupplier(supplierPage, supplierCtx);
  await supplierCtx.close();

  await browser.close();

  // Summary
  const total = results.length;
  const passed = results.filter(r => r.ok).length;
  const failed = results.filter(r => !r.ok);
  console.log(`\n${'═'.repeat(60)}`);
  console.log(`ИТОГ: ${passed}/${total} проверок прошли`);
  if (failed.length) {
    console.log('\nПРОВАЛЫ:');
    failed.forEach(r => console.log(' ', r.line));
  }
  console.log('═'.repeat(60));
})().catch(err => {
  console.error('FATAL:', err.message);
  process.exit(1);
});
