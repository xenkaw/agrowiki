const express = require('express');
const { z } = require('zod');
const { asyncHandler, audit } = require('../../middleware/app');
const { query } = require('../../db');
const { slugify: makeSlug } = require('../../core/slugify');
const router = express.Router();

router.get('/admin/store-categories', asyncHandler(async (req, res) => {
  const categories = await query('SELECT pc.*, COUNT(p.id) AS products_count FROM product_categories pc LEFT JOIN products p ON p.category_id = pc.id GROUP BY pc.id ORDER BY pc.name');
  res.render('shells/workspace', {
    title: 'Категории магазина — AgroWiki',
    page: 'admin-store-categories',
    sidebar: 'admin-sidebar',
    viewPath: 'admin/store-categories',
    categories
  });
}));

router.post('/admin/store-categories', asyncHandler(async (req, res) => {
  const data = z.object({ name: z.string().min(2).max(160), slug: z.string().max(180).optional().nullable() }).parse(req.body);
  const slug = makeSlug(data.slug || data.name, 'item');
  await query('INSERT INTO product_categories (name, slug) VALUES (?, ?)', [data.name, slug]);
  await audit(req, 'create', 'product_category', null, data);
  req.flash('success', 'Категория магазина добавлена.');
  res.redirect('/admin/store-categories');
}));

router.post('/admin/store-categories/:id/update', asyncHandler(async (req, res) => {
  const data = z.object({ name: z.string().min(2).max(160), slug: z.string().min(2).max(180) }).parse(req.body);
  await query('UPDATE product_categories SET name = ?, slug = ? WHERE id = ?', [data.name, data.slug, req.params.id]);
  await audit(req, 'update', 'product_category', req.params.id, data);
  req.flash('success', 'Категория магазина обновлена.');
  res.redirect('/admin/store-categories');
}));

module.exports = router;
