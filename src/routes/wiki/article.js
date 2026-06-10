const express = require('express');
const { asyncHandler } = require('../../middleware/app');
const { first, query } = require('../../db');
const router = express.Router();

const voteSql = (extraWhere, extra = '') => `
  SELECT s.*, u.name AS user_name,
    SUM(CASE WHEN sv.vote = 'support' THEN 1 ELSE 0 END) AS support_count,
    SUM(CASE WHEN sv.vote = 'against' THEN 1 ELSE 0 END) AS against_count,
    SUM(CASE WHEN sv.vote = 'clarify' THEN 1 ELSE 0 END) AS clarify_count
  FROM suggestions s
  JOIN users u ON u.id = s.user_id
  LEFT JOIN suggestion_votes sv ON sv.suggestion_id = s.id
  WHERE s.article_id = ? ${extraWhere}
  GROUP BY s.id
  ORDER BY (SUM(CASE WHEN sv.vote='support' THEN 1 ELSE 0 END) - SUM(CASE WHEN sv.vote='against' THEN 1 ELSE 0 END)) DESC, s.created_at DESC
  ${extra}
`;

router.get('/articles/:slug', asyncHandler(async (req, res) => {
  const article = await first(`
    SELECT a.*, c.name AS category_name, c.slug AS category_slug, c.section, u.name AS author_name
    FROM articles a
    JOIN article_categories c ON c.id = a.category_id
    JOIN users u ON u.id = a.author_id
    WHERE a.slug = ?
  `, [req.params.slug]);
  if (!article) throw Object.assign(new Error('Статья не найдена.'), { status: 404 });
  const user = req.user;
  const canViewDraft = user && (
    user.roles.includes('admin') ||
    user.roles.includes('editor') ||
    user.roles.includes('moderator') ||
    Number(article.author_id) === Number(user.id)
  );
  if (article.status !== 'published' && !canViewDraft) {
    throw Object.assign(new Error('Статья не найдена.'), { status: 404 });
  }

  const [sources, topSuggestions, votingCount, sideSuggestions, comments, versions] = await Promise.all([
    query('SELECT * FROM article_sources WHERE article_id = ? ORDER BY id', [article.id]),
    query(voteSql("AND s.status = 'voting'", 'LIMIT 4'), [article.id]),
    first('SELECT COUNT(*) AS total FROM suggestions WHERE article_id = ? AND status = "voting"', [article.id]),
    query(voteSql("AND s.status = 'side'"), [article.id]),
    query(`SELECT c.*, u.name AS user_name FROM comments c JOIN users u ON u.id = c.user_id WHERE c.article_id = ? AND c.status = 'visible' ORDER BY c.created_at DESC`, [article.id]),
    query('SELECT av.*, u.name AS user_name FROM article_versions av JOIN users u ON u.id = av.user_id WHERE av.article_id = ? ORDER BY av.version_no DESC LIMIT 8', [article.id])
  ]);

  res.render('shells/workspace', {
    title: `${article.title} — AgroWiki`,
    page: 'article',
    sidebar: 'wiki-sidebar',
    viewPath: 'wiki/article',
    narrow: true,
    article,
    sources,
    topSuggestions,
    votingTotal: votingCount ? Number(votingCount.total) : 0,
    sideSuggestions,
    comments,
    versions
  });
}));

router.get('/articles/:slug/suggestions', asyncHandler(async (req, res) => {
  const article = await first(`
    SELECT a.id, a.slug, a.title, a.status, a.author_id, c.section
    FROM articles a
    JOIN article_categories c ON c.id = a.category_id
    WHERE a.slug = ?
  `, [req.params.slug]);
  if (!article) throw Object.assign(new Error('Статья не найдена.'), { status: 404 });
  const user = req.user;
  const canView = article.status === 'published' || (user && (
    user.roles.includes('admin') || user.roles.includes('editor') || user.roles.includes('moderator') ||
    Number(article.author_id) === Number(user.id)
  ));
  if (!canView) throw Object.assign(new Error('Статья не найдена.'), { status: 404 });

  const suggestions = await query(voteSql("AND s.status = 'voting'"), [article.id]);

  res.render('shells/workspace', {
    title: `Все предложения — ${article.title} — AgroWiki`,
    page: 'article',
    sidebar: 'wiki-sidebar',
    viewPath: 'wiki/suggestions',
    narrow: true,
    article,
    suggestions
  });
}));

module.exports = router;
