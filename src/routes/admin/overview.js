const express = require('express');
const { asyncHandler } = require('../../middleware/app');
const { first, query } = require('../../db');
const router = express.Router();

router.get('/admin', asyncHandler(async (req, res) => {
  const [users, articles, suggestions, orders, reports, suppliers, productsPending, sources, comments, animals, fields, logs] = await Promise.all([
    first('SELECT COUNT(*) AS total FROM users'),
    first('SELECT COUNT(*) AS total FROM articles'),
    first('SELECT COUNT(*) AS total FROM suggestions WHERE status = "voting"'),
    first('SELECT COUNT(*) AS total FROM orders WHERE status = "new"'),
    first('SELECT COUNT(*) AS total FROM reports WHERE status != "closed"'),
    first('SELECT COUNT(*) AS total FROM supplier_applications WHERE status = "new"'),
    first('SELECT COUNT(*) AS total FROM products WHERE moderation_status = "pending"'),
    first('SELECT COUNT(*) AS total FROM reference_sources'),
    first('SELECT COUNT(*) AS total FROM comments WHERE status = "visible"'),
    first('SELECT COUNT(*) AS total FROM animals'),
    first('SELECT COUNT(*) AS total FROM fields'),
    query('SELECT al.*, u.name AS user_name FROM audit_logs al LEFT JOIN users u ON u.id = al.user_id ORDER BY al.created_at DESC LIMIT 10')
  ]);
  res.render('shells/workspace', {
    title: 'Админ-панель — AgroWiki',
    page: 'admin',
    sidebar: 'admin-sidebar',
    viewPath: 'admin/index',
    stats: { users, articles, suggestions, orders, reports, suppliers, productsPending, sources, comments, animals, fields },
    logs
  });
}));

module.exports = router;
