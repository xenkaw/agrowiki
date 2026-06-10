const express = require('express');
const { asyncHandler } = require('../../middleware/app');
const { query } = require('../../db');
const router = express.Router();

router.get('/', asyncHandler(async (req, res) => {
  const search = String(req.query.q || '').trim();
  const category = String(req.query.category || '').trim();
  const section = ['livestock', 'crops'].includes(req.query.section) ? req.query.section : '';
  const categories = await query('SELECT * FROM article_categories ORDER BY section, name');
  const params = [];
  let where = 'a.status = "published"';
  let relevanceSql = '0';
  if (search) {
    where += ' AND (MATCH(a.title, a.summary, a.content) AGAINST (? IN NATURAL LANGUAGE MODE) OR a.title LIKE ? OR a.summary LIKE ? OR a.content LIKE ?)';
    relevanceSql = 'MATCH(a.title, a.summary, a.content) AGAINST (? IN NATURAL LANGUAGE MODE)';
    params.push(search, `%${search}%`, `%${search}%`, `%${search}%`);
  }
  if (category) {
    where += ' AND c.slug = ?';
    params.push(category);
  }
  if (section) {
    where += ' AND c.section = ?';
    params.push(section);
  }
  const articles = await query(`
    SELECT a.*, c.name AS category_name, c.section,
      u.name AS author_name, u.reputation AS author_reputation,
      COUNT(DISTINCT cm.id) AS comments_count,
      COUNT(DISTINCT s.id) AS suggestions_count,
      ${relevanceSql} AS relevance
    FROM articles a
    JOIN article_categories c ON c.id = a.category_id
    LEFT JOIN users u ON u.id = a.author_id
    LEFT JOIN comments cm ON cm.article_id = a.id AND cm.status = 'visible'
    LEFT JOIN suggestions s ON s.article_id = a.id
    WHERE ${where}
    GROUP BY a.id
    ORDER BY relevance DESC, a.is_expert_checked DESC, a.updated_at DESC
    LIMIT 60
  `, search ? [search, ...params] : params);
  const recentSuggestions = await query(`
    SELECT s.*, a.title AS article_title, u.name AS user_name
    FROM suggestions s
    JOIN articles a ON a.id = s.article_id
    JOIN users u ON u.id = s.user_id
    ORDER BY s.created_at DESC LIMIT 4
  `);
  res.render('shells/workspace', {
    title: 'База знаний AgroWiki',
    page: 'wiki',
    sidebar: 'wiki-sidebar',
    viewPath: 'wiki/index',
    narrow: true,
    articles,
    categories,
    recentSuggestions,
    search,
    category,
    section
  });
}));

module.exports = router;
