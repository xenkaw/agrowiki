const express = require('express');
const { z } = require('zod');
const { asyncHandler, requireRole, audit } = require('../middleware/app');
const { first, query, transaction } = require('../db');
const { slugify: makeSlug } = require('../core/slugify');
const { hashPassword } = require('../security');
const { ROLE_GROUPS } = require('../config/access');

const router = express.Router();

const supplierRequisitesSchema = z.object({
  organization_type: z.enum(['ip', 'ooo', 'farm', 'other']).default('other'),
  company_name: z.string().min(2).max(180),
  unp: z.string().min(3).max(40),
  legal_address: z.string().min(5).max(255),
  postal_address: z.string().max(255).optional().nullable(),
  bank_account: z.string().max(120).optional().nullable(),
  bank_name: z.string().max(180).optional().nullable(),
  bank_bic: z.string().max(60).optional().nullable(),
  contact_name: z.string().min(2).max(160),
  contact_position: z.string().max(120).optional().nullable(),
  email: z.string().email().max(190),
  phone: z.string().min(5).max(60),
  product_categories: z.string().max(255).optional().nullable(),
  comment: z.string().max(2000).optional().nullable()
});

router.get('/suppliers/apply', (req, res) => {
  res.render('shells/public', {
    title: 'Поставщикам — AgroWiki',
    page: 'suppliers',
    viewPath: 'suppliers/apply'
  });
});

router.post('/suppliers/apply', asyncHandler(async (req, res) => {
  const data = supplierRequisitesSchema.parse({ ...req.body, email: String(req.body.email || '').trim().toLowerCase() });
  const result = await query(
    `INSERT INTO supplier_applications
      (organization_type, company_name, unp, legal_address, postal_address, bank_account, bank_name, bank_bic, contact_name, contact_position, email, phone, product_categories, comment)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [data.organization_type, data.company_name, data.unp, data.legal_address, data.postal_address || null, data.bank_account || null, data.bank_name || null, data.bank_bic || null, data.contact_name, data.contact_position || null, data.email, data.phone, data.product_categories || null, data.comment || null]
  );
  await audit(req, 'create', 'supplier_application', result.insertId, { email: data.email, company: data.company_name });
  req.flash('success', 'Заявка отправлена. После проверки администратор выдаст регистрационный код в панели управления.');
  res.redirect('/suppliers/apply');
}));

router.get('/suppliers/register', (req, res) => {
  res.render('shells/public', {
    title: 'Регистрация поставщика — AgroWiki',
    page: 'suppliers',
    viewPath: 'suppliers/register',
    code: req.query.code || '',
    email: req.query.email || ''
  });
});

router.post('/suppliers/register', asyncHandler(async (req, res) => {
  const data = z.object({
    code: z.string().min(8).max(80),
    name: z.string().min(2).max(120),
    email: z.string().email().max(190),
    phone: z.string().max(40).optional().nullable(),
    password: z.string().min(6).max(80)
  }).parse({ ...req.body, email: String(req.body.email || '').trim().toLowerCase() });
  const invite = await first('SELECT * FROM supplier_invites WHERE code = ? AND email = ? AND used_at IS NULL AND (expires_at IS NULL OR expires_at > NOW())', [data.code, data.email]);
  if (!invite) {
    req.flash('warning', 'Код не найден, уже использован или не совпадает с email.');
    return res.redirect('/suppliers/register');
  }
  const exists = await first('SELECT id FROM users WHERE email = ?', [data.email]);
  if (exists) {
    req.flash('warning', 'Пользователь с таким email уже есть.');
    return res.redirect('/login');
  }
  const userId = await transaction(async (connection) => {
    const [userResult] = await connection.execute('INSERT INTO users (name, email, phone, password_hash, email_verified_at) VALUES (?, ?, ?, ?, NOW())', [data.name, data.email, data.phone || null, hashPassword(data.password)]);
    const [roles] = await connection.execute('SELECT id, slug FROM roles WHERE slug IN ("supplier", "user")');
    for (const role of roles) await connection.execute('INSERT INTO user_roles (user_id, role_id) VALUES (?, ?)', [userResult.insertId, role.id]);
    await connection.execute('UPDATE supplier_invites SET used_by = ?, used_at = NOW() WHERE id = ?', [userResult.insertId, invite.id]);
    await connection.execute('UPDATE supplier_applications SET status = "approved", updated_at = NOW() WHERE id = ?', [invite.application_id]);
    const [apps] = await connection.execute('SELECT * FROM supplier_applications WHERE id = ?', [invite.application_id]);
    const app = apps[0];
    if (app) {
      await connection.execute(
        `INSERT INTO supplier_profiles
          (user_id, application_id, organization_type, organization_name, unp, legal_address, postal_address, bank_account, bank_name, bank_bic, contact_person, contact_position, phone, email, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active')`,
        [userResult.insertId, app.id, app.organization_type, app.company_name, app.unp, app.legal_address, app.postal_address, app.bank_account, app.bank_name, app.bank_bic, app.contact_name, app.contact_position, app.phone, app.email]
      );
    }
    return userResult.insertId;
  });
  req.session.userId = userId;
  await audit(req, 'register', 'supplier', userId, { email: data.email });
  res.redirect('/supplier/products');
}));

router.use('/supplier', requireRole(...ROLE_GROUPS.supplierArea));

router.get('/supplier/products', asyncHandler(async (req, res) => {
  const [categories, products, supplierProfile] = await Promise.all([
    query('SELECT * FROM product_categories ORDER BY name'),
    query('SELECT p.*, c.name AS category_name FROM products p JOIN product_categories c ON c.id = p.category_id WHERE p.supplier_id = ? ORDER BY p.created_at DESC', [req.user.id]),
    first('SELECT * FROM supplier_profiles WHERE user_id = ?', [req.user.id])
  ]);
  res.render('shells/workspace', {
    title: 'Товары поставщика — AgroWiki',
    page: 'supplier-products',
    sidebar: 'supplier-sidebar',
    viewPath: 'suppliers/products',
    categories,
    products,
    supplierProfile
  });
}));

router.post('/supplier/profile', asyncHandler(async (req, res) => {
  const data = supplierRequisitesSchema.omit({ product_categories: true, comment: true }).parse({
    ...req.body,
    email: String(req.body.email || '').trim().toLowerCase()
  });
  await query(
    `INSERT INTO supplier_profiles
      (user_id, organization_type, organization_name, unp, legal_address, postal_address, bank_account, bank_name, bank_bic, contact_person, contact_position, phone, email, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active')
     ON DUPLICATE KEY UPDATE
      organization_type = VALUES(organization_type), organization_name = VALUES(organization_name), unp = VALUES(unp),
      legal_address = VALUES(legal_address), postal_address = VALUES(postal_address), bank_account = VALUES(bank_account),
      bank_name = VALUES(bank_name), bank_bic = VALUES(bank_bic), contact_person = VALUES(contact_person),
      contact_position = VALUES(contact_position), phone = VALUES(phone), email = VALUES(email)`,
    [req.user.id, data.organization_type, data.company_name, data.unp, data.legal_address, data.postal_address || null, data.bank_account || null, data.bank_name || null, data.bank_bic || null, data.contact_name, data.contact_position || null, data.phone, data.email]
  );
  await audit(req, 'update', 'supplier_profile', req.user.id, { organization_name: data.company_name, unp: data.unp });
  req.flash('success', 'Реквизиты поставщика сохранены.');
  res.redirect('/supplier/products');
}));

const ALLOWED_VIDEO = /^https?:\/\/(www\.)?(youtube\.com\/watch|youtu\.be\/|youtube\.com\/embed|vimeo\.com\/)/;

function parseProductGallery(raw, uploadedFiles) {
  const fromText = raw
    ? raw.split('\n').map(u => u.trim()).filter(u => /^https?:\/\//.test(u) || u.startsWith('/uploads/'))
    : [];
  const fromFiles = Array.isArray(uploadedFiles)
    ? uploadedFiles.map(f => f.url)
    : (uploadedFiles ? [uploadedFiles.url] : []);
  const combined = [...fromText];
  fromFiles.forEach(url => { if (!combined.includes(url)) combined.push(url); });
  return combined;
}

router.post('/supplier/products', asyncHandler(async (req, res) => {
  const data = z.object({
    category_id: z.coerce.number().int().positive(),
    title: z.string().min(2).max(220),
    slug: z.string().max(240).optional().nullable(),
    description: z.string().min(5).max(3000),
    price: z.coerce.number().nonnegative(),
    stock_qty: z.coerce.number().int().nonnegative(),
    unit: z.string().min(1).max(40),
    gallery_urls: z.string().optional().nullable(),
    video_url: z.string().max(500).optional().nullable().transform(v => v || null)
  }).parse(req.body);
  const baseSlug = makeSlug(data.slug || data.title, 'product');
  let slug = baseSlug;
  let index = 2;
  while (await first('SELECT id FROM products WHERE slug = ?', [slug])) slug = `${baseSlug}-${index++}`;
  const imageUrl = req.files?.product_image?.url || null;
  const gallery = parseProductGallery(data.gallery_urls, req.files?.product_gallery);
  const videoUrl = data.video_url && ALLOWED_VIDEO.test(data.video_url) ? data.video_url : null;
  const result = await query(
    "INSERT INTO products (category_id, supplier_id, title, slug, description, price, stock_qty, unit, image_url, gallery_json, video_url, moderation_status, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', 0)",
    [data.category_id, req.user.id, data.title, slug, data.description, data.price, data.stock_qty, data.unit, imageUrl, gallery.length ? JSON.stringify(gallery) : null, videoUrl]
  );
  await audit(req, 'create', 'supplier_product', result.insertId, { title: data.title, moderation_status: 'pending' });
  req.flash('success', 'Товар отправлен на проверку администратора.');
  res.redirect('/supplier/products');
}));


router.post('/supplier/products/:id/update', asyncHandler(async (req, res) => {
  const product = await first('SELECT * FROM products WHERE id = ? AND supplier_id = ?', [req.params.id, req.user.id]);
  if (!product) throw Object.assign(new Error('Товар не найден.'), { status: 404 });
  const data = z.object({
    category_id: z.coerce.number().int().positive(),
    title: z.string().min(2).max(220),
    description: z.string().min(5).max(3000),
    price: z.coerce.number().nonnegative(),
    stock_qty: z.coerce.number().int().nonnegative(),
    unit: z.string().min(1).max(40),
    gallery_urls: z.string().optional().nullable(),
    video_url: z.string().max(500).optional().nullable().transform(v => v || null),
    remove_image: z.string().optional().nullable()
  }).parse(req.body);
  const imageUrl = data.remove_image ? null : (req.files?.product_image?.url || product.image_url || null);
  const gallery = parseProductGallery(data.gallery_urls, req.files?.product_gallery);
  const videoUrl = data.video_url && ALLOWED_VIDEO.test(data.video_url) ? data.video_url : null;
  await query(
    "UPDATE products SET category_id=?, title=?, description=?, price=?, stock_qty=?, unit=?, image_url=?, gallery_json=?, video_url=?, moderation_status='pending', is_active=0 WHERE id=? AND supplier_id=?",
    [data.category_id, data.title, data.description, data.price, data.stock_qty, data.unit, imageUrl, gallery.length ? JSON.stringify(gallery) : null, videoUrl, product.id, req.user.id]
  );
  await audit(req, 'update', 'supplier_product', product.id, { title: data.title, moderation_status: 'pending' });
  req.flash('success', 'Изменения отправлены на повторную проверку.');
  res.redirect('/supplier/products');
}));

module.exports = router;
