const { chromium } = require('playwright');

const BASE = 'http://localhost:3000';
const issues = [];

function log(ctx, msg) {
  const line = `[${ctx}] ${msg}`;
  console.log(line);
  issues.push(line);
}

async function checkPage(page, url, ctx) {
  const errors = [];
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', e => errors.push(e.message));

  const resp = await page.goto(BASE + url, { waitUntil: 'domcontentloaded', timeout: 15000 });
  const finalUrl = page.url();
  const status = resp ? resp.status() : '?';
  const title = await page.title();

  const redirected = !finalUrl.includes(BASE + url) && finalUrl !== BASE + url + '/';
  if (redirected) log(ctx, `REDIRECT ${url} → ${finalUrl.replace(BASE, '')}`);

  for (const e of errors) log(ctx, `JS ERROR on ${url}: ${e}`);

  // Check for 500 error text
  const bodyText = await page.locator('body').innerText().catch(() => '');
  if (bodyText.includes('Ошибка') && status >= 500) log(ctx, `SERVER ERROR on ${url}: ${status}`);
  if (bodyText.includes('Cannot ') || bodyText.includes('ECONNREFUSED')) log(ctx, `CRASH on ${url}`);

  return { url, status, title: title.substring(0, 60), finalUrl: finalUrl.replace(BASE, '') };
}

async function login(page, email, password) {
  await page.goto(BASE + '/login', { waitUntil: 'domcontentloaded' });
  await page.locator('[name=email]').fill(email);
  await page.locator('[name=password]').fill(password);
  await page.locator('[type=submit]').click();
  await page.waitForURL(u => !u.includes('/login'), { timeout: 8000 }).catch(() => {});
  const url = page.url();
  return { loggedIn: !url.includes('/login'), finalUrl: url.replace(BASE, '') };
}

async function testNavDuplicates(page, ctx) {
  const navLinks = await page.locator('nav a, header a').allInnerTexts();
  const lower = navLinks.map(t => t.trim().toLowerCase()).filter(Boolean);
  const cartLinks = lower.filter(t => t.includes('корзин') || t === 'cart');
  if (cartLinks.length > 1) log(ctx, `DUPLICATE CART in nav: found ${cartLinks.length} cart links`);

  const seen = {};
  for (const t of lower) {
    if (t.length > 1) {
      seen[t] = (seen[t] || 0) + 1;
      if (seen[t] === 2) log(ctx, `DUPLICATE NAV ITEM: "${t}"`);
    }
  }
}

async function testStoreFilters(page, ctx) {
  await page.goto(BASE + '/store', { waitUntil: 'domcontentloaded' });

  // Check category filter
  const catSelects = await page.locator('select, [name=category], [name=cat]').count();
  const searchInput = await page.locator('[name=q], [name=search], input[type=search]').count();

  if (catSelects === 0 && searchInput === 0) {
    log(ctx, 'STORE: no filter controls found (no search input or category select)');
  }

  // Try submitting filter form
  const form = page.locator('form[action="/store"], form').first();
  const hasForm = await form.count() > 0;
  if (!hasForm) log(ctx, 'STORE: no filter form found');
}

async function testAddToCart(page, ctx) {
  await page.goto(BASE + '/store', { waitUntil: 'domcontentloaded' });
  const addBtn = page.locator('form[action*="/store/cart"] button, a[href*="/store/cart"], button:has-text("В корзину"), button:has-text("Добавить")').first();
  const hasBtn = await addBtn.count() > 0;
  if (!hasBtn) {
    log(ctx, 'STORE: no "Add to cart" button found on store page');
    return;
  }

  const initialCartCount = await page.locator('[data-cart], .cart-count, .badge').first().innerText().catch(() => '0');
  await addBtn.click();
  await page.waitForLoadState('domcontentloaded');
  const afterUrl = page.url();
  if (afterUrl.includes('/login')) {
    log(ctx, 'STORE: add to cart redirects to login (expected for guests)');
  }
}

async function testWikiButtons(page, ctx) {
  await page.goto(BASE + '/wiki', { waitUntil: 'domcontentloaded' });
  const articleLinks = await page.locator('a[href*="/wiki/articles/"]').count();
  if (articleLinks === 0) {
    log(ctx, 'WIKI: no article links found on wiki index');
    return;
  }

  // Click first article
  const firstLink = page.locator('a[href*="/wiki/articles/"]').first();
  const href = await firstLink.getAttribute('href');
  await page.goto(BASE + href, { waitUntil: 'domcontentloaded' });

  const errors = [];
  page.on('pageerror', e => errors.push(e.message));

  const heading = await page.locator('h1, h2').first().innerText().catch(() => '');
  if (!heading) log(ctx, `WIKI ARTICLE: no heading found on ${href}`);

  // Check for broken buttons
  const brokenBtns = await page.locator('button[disabled], button:has-text("undefined"), button:has-text("null")').count();
  if (brokenBtns > 0) log(ctx, `WIKI ARTICLE: ${brokenBtns} broken buttons found`);

  for (const e of errors) log(ctx, `WIKI ARTICLE JS ERROR: ${e}`);
}

async function testAdminSection(page, section, ctx) {
  const r = await checkPage(page, section, ctx);
  if (r.status >= 400) log(ctx, `ADMIN ${section}: HTTP ${r.status}`);

  const tables = await page.locator('table').count();
  const emptyState = await page.locator('.empty, :has-text("Нет данных"), :has-text("пусто")').count();

  // Check for visible JS errors in page
  const bodyText = await page.locator('body').innerText().catch(() => '');
  if (bodyText.includes('ReferenceError') || bodyText.includes('TypeError') || bodyText.includes('SyntaxError')) {
    log(ctx, `ADMIN ${section}: JS error text visible in page`);
  }

  return r;
}

async function testFarmerDashboard(page, ctx) {
  const pages = ['/dashboard', '/animals', '/fields', '/recommendations', '/cart', '/profile', '/orders'];
  for (const p of pages) {
    const r = await checkPage(page, p, ctx);
    if (r.status >= 400) log(ctx, `FARMER ${p}: HTTP ${r.status}`);
    else console.log(`  OK ${p} (${r.status}) → ${r.finalUrl}`);
  }
}

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();

  console.log('\n=== GUEST SESSION ===');
  const guestPages = ['/', '/wiki', '/store', '/login', '/register', '/suppliers/apply'];
  for (const p of guestPages) {
    const r = await checkPage(page, p, 'GUEST');
    console.log(`  ${r.status} ${p} → "${r.title}"`);
  }

  // Guest protected pages should redirect
  const protectedPages = ['/cart', '/dashboard', '/animals', '/fields', '/admin'];
  for (const p of protectedPages) {
    const resp = await page.goto(BASE + p, { waitUntil: 'domcontentloaded' });
    const finalUrl = page.url().replace(BASE, '');
    const status = resp ? resp.status() : '?';
    console.log(`  GUEST ${p}: ${status} → ${finalUrl}`);
    if (!finalUrl.includes('/login') && !finalUrl.includes('/403') && p !== '/admin') {
      log('GUEST', `${p} should redirect to login but went to ${finalUrl}`);
    }
  }

  await testNavDuplicates(page, 'GUEST');
  await testStoreFilters(page, 'GUEST');

  console.log('\n=== FARMER SESSION ===');
  await context.clearCookies();
  const farmerLogin = await login(page, 'farmer@agrowiki.local', 'farmer123');
  console.log('  Login result:', farmerLogin);

  if (farmerLogin.loggedIn) {
    await testNavDuplicates(page, 'FARMER');
    await testFarmerDashboard(page, 'FARMER');
    await testAddToCart(page, 'FARMER');
    await testWikiButtons(page, 'FARMER');
  } else {
    log('FARMER', 'LOGIN FAILED');
  }

  console.log('\n=== ADMIN SESSION ===');
  await context.clearCookies();
  const adminLogin = await login(page, 'admin@agrowiki.local', 'admin123');
  console.log('  Login result:', adminLogin);

  if (adminLogin.loggedIn) {
    await testNavDuplicates(page, 'ADMIN');
    const adminSections = ['/admin', '/admin/users', '/admin/articles', '/admin/products',
      '/admin/orders', '/admin/suppliers', '/admin/settings', '/admin/audit',
      '/admin/categories', '/admin/sources', '/admin/comments', '/admin/reports',
      '/admin/notifications', '/admin/dictionaries', '/moderation'];
    for (const s of adminSections) {
      const r = await testAdminSection(page, s, 'ADMIN');
      console.log(`  ${r.status} ${s} → ${r.finalUrl}`);
    }

    // Test admin pages for broken elements
    await page.goto(BASE + '/admin/users', { waitUntil: 'domcontentloaded' });
    const modalTriggers = await page.locator('[data-modal], [data-bs-toggle="modal"]').count();
    console.log(`  admin/users modal triggers: ${modalTriggers}`);

    await page.goto(BASE + '/admin/products', { waitUntil: 'domcontentloaded' });
    const productRows = await page.locator('table tbody tr').count();
    console.log(`  admin/products table rows: ${productRows}`);
  } else {
    log('ADMIN', 'LOGIN FAILED');
  }

  console.log('\n=== EDITOR SESSION ===');
  await context.clearCookies();
  const editorLogin = await login(page, 'editor@agrowiki.local', 'editor123');
  console.log('  Login result:', editorLogin);

  if (editorLogin.loggedIn) {
    const r = await checkPage(page, '/moderation', 'EDITOR');
    console.log(`  /moderation: ${r.status}`);
    const adminAccess = await page.goto(BASE + '/admin/users', { waitUntil: 'domcontentloaded' });
    const adminStatus = adminAccess ? adminAccess.status() : '?';
    console.log(`  /admin/users (should be 403): ${adminStatus} → ${page.url().replace(BASE, '')}`);
    if (adminStatus !== 403 && !page.url().includes('/403')) {
      log('EDITOR', `/admin/users returned ${adminStatus}, expected 403`);
    }
  }

  console.log('\n=== SUPPLIER SESSION ===');
  await context.clearCookies();
  const supplierLogin = await login(page, 'supplier@agrowiki.local', 'supplier123');
  console.log('  Login result:', supplierLogin);

  if (supplierLogin.loggedIn) {
    const r = await checkPage(page, '/supplier/products', 'SUPPLIER');
    console.log(`  /supplier/products: ${r.status}`);
    const adminAccess = await page.goto(BASE + '/admin', { waitUntil: 'domcontentloaded' });
    const adminStatus = adminAccess ? adminAccess.status() : '?';
    console.log(`  /admin (should be 403): ${adminStatus} → ${page.url().replace(BASE, '')}`);
  }

  await browser.close();

  console.log('\n\n=== ISSUES FOUND ===');
  if (issues.length === 0) {
    console.log('No issues found!');
  } else {
    for (const i of issues) console.log(' !', i);
  }
  console.log(`\nTotal issues: ${issues.length}`);
})().catch(err => {
  console.error('FATAL:', err.message);
  process.exit(1);
});
