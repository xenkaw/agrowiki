const express = require('express');
const { z } = require('zod');
const { asyncHandler, requireAuth, audit } = require('../../middleware/app');
const { first, query, transaction } = require('../../db');
const { slugify: makeSlug } = require('../../core/slugify');
const { articleSchema, canEditArticle } = require('./shared');
const router = express.Router();

router.get('/articles/:slug/edit', requireAuth, asyncHandler(async (req, res) => {
  const article = await first('SELECT * FROM articles WHERE slug = ?', [req.params.slug]);
  if (!article) throw Object.assign(new Error('Статья не найдена.'), { status: 404 });
  if (!canEditArticle(req.user, article)) throw Object.assign(new Error('Недостаточно прав для редактирования.'), { status: 403 });
  const categories = await query('SELECT * FROM article_categories ORDER BY section, name');
  const sources = await query('SELECT * FROM article_sources WHERE article_id = ? ORDER BY id', [article.id]);
  res.render('shells/workspace', {
    title: `Редактирование — ${article.title}`,
    page: 'article',
    sidebar: 'wiki-sidebar',
    viewPath: 'wiki/edit',
    narrow: true,
    article,
    categories,
    sources
  });
}));

router.post('/articles/:id/edit', requireAuth, asyncHandler(async (req, res) => {
  const article = await first('SELECT * FROM articles WHERE id = ?', [req.params.id]);
  if (!article) throw Object.assign(new Error('Статья не найдена.'), { status: 404 });
  if (!canEditArticle(req.user, article)) throw Object.assign(new Error('Недостаточно прав для редактирования.'), { status: 403 });
  const data = articleSchema.extend({ change_note: z.string().max(255).optional().nullable() }).parse(req.body);
  const uploadedImage = req.files?.article_image?.url || null;
  const imageUrl = data.remove_image ? null : (uploadedImage || data.image_url || article.image_url || null);
  let slug = article.slug;
  if (data.title !== article.title) {
    const baseSlug = makeSlug(data.title, 'article');
    slug = baseSlug;
    let index = 2;
    while (await first('SELECT id FROM articles WHERE slug = ? AND id != ?', [slug, article.id])) slug = `${baseSlug}-${index++}`;
  }
  await transaction(async (connection) => {
    await connection.execute('UPDATE articles SET category_id = ?, slug = ?, title = ?, summary = ?, image_url = ?, content = ?, updated_at = NOW() WHERE id = ?', [data.category_id, slug, data.title, data.summary, imageUrl, data.content, article.id]);
    const [[nextVersion]] = await connection.execute('SELECT COALESCE(MAX(version_no), 0) + 1 AS version_no FROM article_versions WHERE article_id = ?', [article.id]);
    await connection.execute('INSERT INTO article_versions (article_id, user_id, version_no, title, content, change_note) VALUES (?, ?, ?, ?, ?, ?)', [article.id, req.user.id, nextVersion.version_no, data.title, data.content, data.change_note || 'Редактирование статьи']);
    if (data.source_title) {
      await connection.execute('INSERT INTO article_sources (article_id, source_type, title, official_url) VALUES (?, ?, ?, ?)', [article.id, data.source_type || 'web', data.source_title, data.official_url || null]);
    }
  });
  await audit(req, 'update', 'article', article.id, { title: data.title });
  req.flash('success', 'Статья обновлена.');
  res.redirect(`/wiki/articles/${slug}`);
}));

module.exports = router;
