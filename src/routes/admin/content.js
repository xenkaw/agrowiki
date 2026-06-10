const express = require('express');
const { z } = require('zod');
const { asyncHandler, audit } = require('../../middleware/app');
const { first, query } = require('../../db');
const { slugify: makeSlug } = require('../../core/slugify');
const router = express.Router();

router.get('/admin/articles', asyncHandler(async (req, res) => {
  const articles = await query('SELECT a.*, c.name AS category_name, u.name AS author_name FROM articles a JOIN article_categories c ON c.id = a.category_id JOIN users u ON u.id = a.author_id ORDER BY a.updated_at DESC LIMIT 100');
  res.render('shells/workspace', {
    title: 'Материалы — AgroWiki',
    page: 'admin-articles',
    sidebar: 'admin-sidebar',
    viewPath: 'admin/articles',
    articles
  });
}));

router.post('/admin/articles/:id/status', asyncHandler(async (req, res) => {
  const data = z.object({ status: z.enum(['draft','published','archived']), is_expert_checked: z.coerce.number().int().min(0).max(1), usefulness_score: z.coerce.number().int().min(0).max(100) }).parse(req.body);
  const article = await first('SELECT id FROM articles WHERE id = ?', [req.params.id]);
  if (!article) throw Object.assign(new Error('Материал не найден.'), { status: 404 });
  await query('UPDATE articles SET status = ?, is_expert_checked = ?, usefulness_score = ?, published_at = IF(? = "published", COALESCE(published_at, NOW()), published_at) WHERE id = ?', [data.status, data.is_expert_checked, data.usefulness_score, data.status, article.id]);
  await audit(req, 'update_status', 'article', article.id, data);
  req.flash('success', 'Материал обновлен.');
  res.redirect('/admin/articles');
}));

router.get('/admin/categories', asyncHandler(async (req, res) => {
  const categories = await query('SELECT c.*, p.name AS parent_name FROM article_categories c LEFT JOIN article_categories p ON p.id = c.parent_id ORDER BY c.section, c.name');
  res.render('shells/workspace', {
    title: 'Разделы Wiki — AgroWiki',
    page: 'admin-categories',
    sidebar: 'admin-sidebar',
    viewPath: 'admin/categories',
    categories
  });
}));

router.post('/admin/categories', asyncHandler(async (req, res) => {
  const data = z.object({ section: z.enum(['livestock','crops']), name: z.string().min(2).max(160), slug: z.string().max(180).optional().nullable() }).parse(req.body);
  const slug = makeSlug(data.slug || data.name, 'item');
  await query('INSERT INTO article_categories (section, name, slug) VALUES (?, ?, ?)', [data.section, data.name, slug]);
  await audit(req, 'create', 'article_category', null, data);
  req.flash('success', 'Раздел добавлен.');
  res.redirect('/admin/categories');
}));

router.post('/admin/categories/:id/update', asyncHandler(async (req, res) => {
  const data = z.object({ section: z.enum(['livestock','crops']), name: z.string().min(2).max(160), slug: z.string().min(2).max(180) }).parse(req.body);
  await query('UPDATE article_categories SET section = ?, name = ?, slug = ? WHERE id = ?', [data.section, data.name, data.slug, req.params.id]);
  await audit(req, 'update', 'article_category', req.params.id, data);
  req.flash('success', 'Раздел обновлен.');
  res.redirect('/admin/categories');
}));

module.exports = router;
