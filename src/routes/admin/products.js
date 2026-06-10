const express = require('express');
const { z } = require('zod');
const { asyncHandler, audit } = require('../../middleware/app');
const { first, query } = require('../../db');
const { slugify: makeSlug } = require('../../core/slugify');
const router = express.Router();

const productStatusValues = ['pending', 'published', 'hidden', 'rejected'];

function productSchema(isUpdate = false) {
  return z.object({
    category_id: z.coerce.number().int().positive(),
    title: z.string().min(2).max(220),
    slug: isUpdate ? z.string().min(2).max(240) : z.string().max(240).optional().nullable(),
    description: z.string().min(5).max(3000),
    price: z.coerce.number().nonnegative(),
    stock_qty: z.coerce.number().int().nonnegative(),
    unit: z.string().min(1).max(40),
    moderation_status: z.enum(productStatusValues).optional().default('published'),
    is_active: z.coerce.number().int().min(0).max(1).optional().default(1)
  });
}

router.get('/admin/products', asyncHandler(async (req, res) => {
  const [products, categories] = await Promise.all([
    query(`
      SELECT p.*, c.name AS category_name, u.name AS supplier_name
      FROM products p
      JOIN product_categories c ON c.id = p.category_id
      LEFT JOIN users u ON u.id = p.supplier_id
      ORDER BY FIELD(p.moderation_status, 'pending', 'published', 'hidden', 'rejected'), p.created_at DESC
    `),
    query('SELECT * FROM product_categories ORDER BY name')
  ]);
  res.render('shells/workspace', {
    title: 'Товары — AgroWiki',
    page: 'admin-products',
    sidebar: 'admin-sidebar',
    viewPath: 'admin/products',
    products,
    categories,
    productStatusValues
  });
}));

router.post('/admin/products', asyncHandler(async (req, res) => {
  const data = productSchema(false).parse(req.body);
  const baseSlug = makeSlug(data.slug || data.title, 'item');
  let slug = baseSlug;
  let index = 2;
  while (await first('SELECT id FROM products WHERE slug = ?', [slug])) slug = `${baseSlug}-${index++}`;
  const imageUrl = req.files?.product_image?.url || null;
  const result = await query(
    'INSERT INTO products (category_id, title, slug, description, price, stock_qty, unit, image_url, moderation_status, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [data.category_id, data.title, slug, data.description, data.price, data.stock_qty, data.unit, imageUrl, data.moderation_status, data.is_active]
  );
  await audit(req, 'create', 'product', result.insertId, { title: data.title, moderation_status: data.moderation_status });
  req.flash('success', 'Товар сохранен.');
  res.redirect('/admin/products');
}));

router.post('/admin/products/:id/update', asyncHandler(async (req, res) => {
  const product = await first('SELECT * FROM products WHERE id = ?', [req.params.id]);
  if (!product) throw Object.assign(new Error('Товар не найден.'), { status: 404 });
  const data = productSchema(true).parse(req.body);
  const duplicate = await first('SELECT id FROM products WHERE slug = ? AND id != ?', [data.slug, product.id]);
  if (duplicate) {
    req.flash('warning', 'Такой slug уже используется другим товаром.');
    return res.redirect('/admin/products');
  }
  const imageUrl = req.files?.product_image?.url || product.image_url || null;
  await query(
    'UPDATE products SET category_id = ?, title = ?, slug = ?, description = ?, price = ?, stock_qty = ?, unit = ?, image_url = ?, moderation_status = ?, is_active = ? WHERE id = ?',
    [data.category_id, data.title, data.slug, data.description, data.price, data.stock_qty, data.unit, imageUrl, data.moderation_status, data.is_active, product.id]
  );
  await audit(req, 'update', 'product', product.id, { title: data.title, moderation_status: data.moderation_status, is_active: data.is_active });
  req.flash('success', 'Товар обновлен.');
  res.redirect('/admin/products');
}));

router.post('/admin/products/:id/moderation', asyncHandler(async (req, res) => {
  const data = z.object({ moderation_status: z.enum(productStatusValues), is_active: z.coerce.number().int().min(0).max(1) }).parse(req.body);
  const product = await first('SELECT id FROM products WHERE id = ?', [req.params.id]);
  if (!product) throw Object.assign(new Error('Товар не найден.'), { status: 404 });
  await query('UPDATE products SET moderation_status = ?, is_active = ? WHERE id = ?', [data.moderation_status, data.is_active, product.id]);
  await audit(req, 'moderate', 'product', product.id, data);
  req.flash('success', 'Статус товара обновлен.');
  res.redirect('/admin/products');
}));

module.exports = router;
