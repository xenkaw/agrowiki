const express = require('express');
const { z } = require('zod');
const { asyncHandler, audit } = require('../../middleware/app');
const { first, query, transaction } = require('../../db');
const router = express.Router();

router.get('/moderation', asyncHandler(async (req, res) => {
  const [suggestions, reports, products] = await Promise.all([
    query(`
      SELECT s.*, a.title AS article_title, a.slug AS article_slug, u.name AS user_name,
        SUM(CASE WHEN sv.vote = 'support' THEN 1 ELSE 0 END) AS support_count,
        SUM(CASE WHEN sv.vote = 'against' THEN 1 ELSE 0 END) AS against_count,
        SUM(CASE WHEN sv.vote = 'clarify' THEN 1 ELSE 0 END) AS clarify_count
      FROM suggestions s
      JOIN articles a ON a.id = s.article_id
      JOIN users u ON u.id = s.user_id
      LEFT JOIN suggestion_votes sv ON sv.suggestion_id = s.id
      WHERE s.status IN ('voting','side')
      GROUP BY s.id
      ORDER BY s.created_at DESC
    `),
    query('SELECT r.*, u.name AS user_name FROM reports r JOIN users u ON u.id = r.user_id WHERE r.status != "closed" ORDER BY r.created_at DESC'),
    query("SELECT p.*, c.name AS category_name, u.name AS supplier_name FROM products p JOIN product_categories c ON c.id = p.category_id LEFT JOIN users u ON u.id = p.supplier_id WHERE p.moderation_status = 'pending' ORDER BY p.created_at DESC LIMIT 20")
  ]);
  res.render('shells/workspace', {
    title: 'Модерация — AgroWiki',
    page: 'moderation',
    sidebar: 'admin-sidebar',
    viewPath: 'admin/moderation',
    suggestions,
    reports,
    products
  });
}));

router.get('/moderation/suggestions/:id/preview', asyncHandler(async (req, res) => {
  const suggestion = await first('SELECT s.*, a.title AS article_title, a.slug AS article_slug, a.content AS article_content, u.name AS user_name FROM suggestions s JOIN articles a ON a.id = s.article_id JOIN users u ON u.id = s.user_id WHERE s.id = ?', [req.params.id]);
  if (!suggestion) throw Object.assign(new Error('Предложение не найдено.'), { status: 404 });
  let mergedContent = suggestion.article_content;
  if (suggestion.type === 'replace' && suggestion.fragment && suggestion.article_content.includes(suggestion.fragment)) {
    mergedContent = suggestion.article_content.replace(suggestion.fragment, suggestion.proposed_text);
  } else {
    mergedContent = `${suggestion.article_content}\n\n${suggestion.proposed_text}`;
  }
  res.render('shells/workspace', {
    title: `Превью правки — ${suggestion.article_title}`,
    page: 'moderation',
    sidebar: 'admin-sidebar',
    viewPath: 'admin/suggestion-preview',
    suggestion,
    mergedContent
  });
}));

router.post('/moderation/suggestions/:id/status', asyncHandler(async (req, res) => {
  const status = z.enum(['accepted','side','rejected','hidden']).parse(req.body.status);
  const editedContent = typeof req.body.edited_content === 'string' && req.body.edited_content.trim() ? req.body.edited_content.trim() : null;
  const suggestion = await first('SELECT * FROM suggestions WHERE id = ?', [req.params.id]);
  if (!suggestion) throw Object.assign(new Error('Предложение не найдено.'), { status: 404 });
  await transaction(async (connection) => {
    await connection.execute('UPDATE suggestions SET status = ? WHERE id = ?', [status, suggestion.id]);
    if (status === 'accepted') {
      const [[article]] = await connection.execute('SELECT * FROM articles WHERE id = ?', [suggestion.article_id]);
      const [[nextVersion]] = await connection.execute('SELECT COALESCE(MAX(version_no), 0) + 1 AS version_no FROM article_versions WHERE article_id = ?', [article.id]);
      let newContent;
      if (editedContent) {
        newContent = editedContent;
      } else if (suggestion.type === 'replace' && suggestion.fragment && article.content.includes(suggestion.fragment)) {
        newContent = article.content.replace(suggestion.fragment, suggestion.proposed_text);
      } else {
        newContent = `${article.content}\n\n${suggestion.proposed_text}`;
      }
      await connection.execute('UPDATE articles SET content = ?, updated_at = NOW() WHERE id = ?', [newContent, article.id]);
      await connection.execute('INSERT INTO article_versions (article_id, user_id, version_no, title, content, change_note) VALUES (?, ?, ?, ?, ?, ?)', [article.id, req.user.id, nextVersion.version_no, article.title, newContent, 'Принято предложение пользователя']);
    }
  });
  await audit(req, 'moderate', 'suggestion', suggestion.id, { status, edited: !!editedContent });
  req.flash('success', 'Статус предложения обновлен.');
  res.redirect('/moderation');
}));

router.post('/moderation/reports/:id/status', asyncHandler(async (req, res) => {
  const status = z.enum(['reviewing','closed']).parse(req.body.status);
  const report = await first('SELECT * FROM reports WHERE id = ?', [req.params.id]);
  if (!report) throw Object.assign(new Error('Жалоба не найдена.'), { status: 404 });
  await query('UPDATE reports SET status = ? WHERE id = ?', [status, report.id]);
  await audit(req, 'update_status', 'report', report.id, { status });
  res.redirect('/moderation');
}));


router.post('/moderation/products/:id/status', asyncHandler(async (req, res) => {
  const data = z.object({ moderation_status: z.enum(['published','hidden','rejected']), is_active: z.coerce.number().int().min(0).max(1).optional() }).parse(req.body);
  const product = await first('SELECT id FROM products WHERE id = ?', [req.params.id]);
  if (!product) throw Object.assign(new Error('Товар не найден.'), { status: 404 });
  const isActive = data.is_active ?? (data.moderation_status === 'published' ? 1 : 0);
  await query('UPDATE products SET moderation_status = ?, is_active = ? WHERE id = ?', [data.moderation_status, isActive, product.id]);
  await audit(req, 'moderate', 'product', product.id, { moderation_status: data.moderation_status, is_active: isActive });
  req.flash('success', 'Статус товара обновлен.');
  res.redirect('/moderation');
}));

module.exports = router;
