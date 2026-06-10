const express = require('express');
const { z } = require('zod');
const { asyncHandler, requireAuth, audit } = require('../../middleware/app');
const { first, query } = require('../../db');
const { suggestionSchema } = require('./shared');
const router = express.Router();

router.post('/articles/:id/suggestions', requireAuth, asyncHandler(async (req, res) => {
  const data = suggestionSchema.parse(req.body);
  const article = await first('SELECT id, slug FROM articles WHERE id = ?', [req.params.id]);
  if (!article) throw Object.assign(new Error('Статья не найдена.'), { status: 404 });
  const result = await query('INSERT INTO suggestions (article_id, user_id, type, fragment, proposed_text, justification, source_title, source_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?)', [article.id, req.user.id, data.type, data.fragment || null, data.proposed_text, data.justification, data.source_title || null, data.source_url || null]);
  await audit(req, 'create', 'suggestion', result.insertId, data);
  req.flash('success', 'Предложение отправлено на голосование.');
  res.redirect(`/wiki/articles/${article.slug}#edits`);
}));

router.post('/suggestions/:id/vote', requireAuth, asyncHandler(async (req, res) => {
  const vote = z.enum(['support', 'against', 'clarify']).parse(req.body.vote);
  const suggestion = await first('SELECT s.*, a.slug FROM suggestions s JOIN articles a ON a.id = s.article_id WHERE s.id = ?', [req.params.id]);
  if (!suggestion) throw Object.assign(new Error('Предложение не найдено.'), { status: 404 });
  await query(`
    INSERT INTO suggestion_votes (suggestion_id, user_id, vote)
    VALUES (?, ?, ?)
    ON DUPLICATE KEY UPDATE vote = VALUES(vote), created_at = CURRENT_TIMESTAMP
  `, [suggestion.id, req.user.id, vote]);
  await audit(req, 'vote', 'suggestion', suggestion.id, { vote });
  req.flash('success', 'Голос учтён.');
  res.redirect(`/wiki/articles/${suggestion.slug}#edits`);
}));

router.post('/articles/:id/comments', requireAuth, asyncHandler(async (req, res) => {
  const body = z.string().min(2).max(3000).parse(req.body.body);
  const article = await first('SELECT id, slug FROM articles WHERE id = ?', [req.params.id]);
  if (!article) throw Object.assign(new Error('Статья не найдена.'), { status: 404 });
  const result = await query('INSERT INTO comments (article_id, user_id, body) VALUES (?, ?, ?)', [article.id, req.user.id, body]);
  await audit(req, 'create', 'comment', result.insertId, { article_id: article.id });
  req.flash('success', 'Комментарий добавлен.');
  res.redirect(`/wiki/articles/${article.slug}#comments`);
}));

router.post('/articles/:id/rate', requireAuth, asyncHandler(async (req, res) => {
  const score = z.coerce.number().int().min(1).max(5).parse(req.body.score);
  const article = await first('SELECT id, slug FROM articles WHERE id = ?', [req.params.id]);
  if (!article) throw Object.assign(new Error('Статья не найдена.'), { status: 404 });
  await query('INSERT INTO ratings (article_id, user_id, score) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE score = VALUES(score)', [article.id, req.user.id, score]);
  await query('UPDATE articles SET usefulness_score = (SELECT ROUND(AVG(score) * 20) FROM ratings WHERE article_id = ?) WHERE id = ?', [article.id, article.id]);
  req.flash('success', 'Оценка принята.');
  res.redirect(`/wiki/articles/${article.slug}`);
}));

router.post('/articles/:id/reports', requireAuth, asyncHandler(async (req, res) => {
  const reason = z.enum(['spam', 'danger', 'unreliable', 'copyright', 'other']).parse(req.body.reason);
  const details = z.string().max(2000).optional().parse(req.body.details || '');
  const article = await first('SELECT id, slug FROM articles WHERE id = ?', [req.params.id]);
  if (!article) throw Object.assign(new Error('Статья не найдена.'), { status: 404 });
  const result = await query('INSERT INTO reports (user_id, target_type, target_id, reason, details) VALUES (?, "article", ?, ?, ?)', [req.user.id, article.id, reason, details]);
  await audit(req, 'report', 'article', article.id, { report_id: result.insertId, reason });
  req.flash('success', 'Жалоба отправлена на проверку.');
  res.redirect(`/wiki/articles/${article.slug}`);
}));

module.exports = router;
