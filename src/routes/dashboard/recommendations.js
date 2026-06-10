const express = require('express');
const { z } = require('zod');
const { asyncHandler, audit } = require('../../middleware/app');
const { first, query } = require('../../db');
const { getOrCreateFarm } = require('../../services/farm.service');
const { refreshRecommendations } = require('../../services/recommendations.service');
const router = express.Router();

router.post('/recommendations/:id/status', asyncHandler(async (req, res) => {
  const farm = await getOrCreateFarm(req.user.id);
  const status = z.enum(['open','accepted','changed','template','closed']).parse(req.body.status);
  const recommendation = await first('SELECT * FROM recommendations WHERE id = ? AND farm_id = ?', [req.params.id, farm.id]);
  if (!recommendation) throw Object.assign(new Error('Рекомендация не найдена.'), { status: 404 });
  await query('UPDATE recommendations SET status = ? WHERE id = ?', [status, recommendation.id]);
  await audit(req, 'update_status', 'recommendation', recommendation.id, { status });
  res.redirect('/recommendations');
}));

router.get('/recommendations', asyncHandler(async (req, res) => {
  const farm = await getOrCreateFarm(req.user.id);
  await refreshRecommendations(farm.id).catch(() => {});
  const problem = String(req.query.problem || '').trim();
  const recommendations = await query(`
    SELECT r.*, p.title AS product_title, p.price AS product_price, p.slug AS product_slug
    FROM recommendations r
    LEFT JOIN products p ON p.id = r.product_id
    WHERE r.farm_id = ?
    ORDER BY FIELD(r.status, 'open','accepted','changed','template','closed'), FIELD(r.priority, 'high','medium','low'), r.created_at DESC
  `, [farm.id]);
  let matchedArticles = [];
  if (problem) {
    matchedArticles = await query(`
      SELECT a.*, c.name AS category_name, c.section,
        MATCH(a.title, a.summary, a.content) AGAINST (? IN NATURAL LANGUAGE MODE) AS relevance
      FROM articles a
      JOIN article_categories c ON c.id = a.category_id
      WHERE a.status = 'published'
        AND (MATCH(a.title, a.summary, a.content) AGAINST (? IN NATURAL LANGUAGE MODE) OR a.title LIKE ? OR a.summary LIKE ? OR a.content LIKE ?)
      ORDER BY relevance DESC, a.is_expert_checked DESC, a.usefulness_score DESC
      LIMIT 8
    `, [problem, problem, `%${problem}%`, `%${problem}%`, `%${problem}%`]);
  }
  const stats = await first(`
    SELECT SUM(status = 'open') AS open_count,
           SUM(status IN ('accepted','changed','template')) AS accepted_count
    FROM recommendations WHERE farm_id = ?
  `, [farm.id]);
  res.render('shells/workspace', {
    title: 'Подбор материалов — AgroWiki',
    page: 'recommendations',
    sidebar: 'dashboard-sidebar',
    viewPath: 'dashboard/recommendations',
    recommendations,
    matchedArticles,
    problem,
    stats
  });
}));

module.exports = router;
