const express = require('express');
const { asyncHandler, requireRole, audit } = require('../../middleware/app');
const { first, query, transaction } = require('../../db');
const { slugify: makeSlug } = require('../../core/slugify');
const { ROLE_GROUPS } = require('../../config/access');
const { articleSchema } = require('./shared');
const router = express.Router();

router.get('/articles/new', requireRole(...ROLE_GROUPS.wikiWrite), asyncHandler(async (req, res) => {
  const categories = await query('SELECT * FROM article_categories ORDER BY section, name');
  res.render('shells/workspace', {
    title: 'Новая статья — AgroWiki',
    page: 'wiki',
    sidebar: 'wiki-sidebar',
    viewPath: 'wiki/new',
    narrow: true,
    categories
  });
}));

router.post('/articles', requireRole(...ROLE_GROUPS.wikiWrite), asyncHandler(async (req, res) => {
  const data = articleSchema.parse(req.body);
  const baseSlug = makeSlug(data.title, 'article');
  let slug = baseSlug;
  let index = 2;
  while (await first('SELECT id FROM articles WHERE slug = ?', [slug])) slug = `${baseSlug}-${index++}`;
  const uploadedImage = req.files?.article_image?.url || null;
  const imageUrl = uploadedImage || data.image_url || null;
  const articleId = await transaction(async (connection) => {
    const status = req.user.roles.includes('admin') || req.user.roles.includes('editor') ? 'published' : 'draft';
    const [result] = await connection.execute(`
      INSERT INTO articles (category_id, author_id, slug, title, summary, image_url, content, status, is_expert_checked, usefulness_score, published_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [data.category_id, req.user.id, slug, data.title, data.summary, imageUrl, data.content, status, status === 'published' ? 1 : 0, status === 'published' ? 90 : 0, status === 'published' ? new Date() : null]);
    await connection.execute('INSERT INTO article_versions (article_id, user_id, version_no, title, content, change_note) VALUES (?, ?, 1, ?, ?, ?)', [result.insertId, req.user.id, data.title, data.content, 'Создание статьи']);
    if (data.source_title) {
      await connection.execute('INSERT INTO article_sources (article_id, source_type, title, official_url) VALUES (?, ?, ?, ?)', [result.insertId, data.source_type || 'web', data.source_title, data.official_url || null]);
    }
    return result.insertId;
  });
  await audit(req, 'create', 'article', articleId, { title: data.title });
  req.flash('success', 'Статья сохранена.');
  res.redirect(`/wiki/articles/${slug}`);
}));

module.exports = router;
