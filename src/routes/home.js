const express = require('express');
const { z } = require('zod');
const { asyncHandler, requireAuth, audit } = require('../middleware/app');
const { first, query } = require('../db');
const { hashPassword, verifyPassword } = require('../security');
const router = express.Router();

function parseJson(value) {
  if (!value) return null;
  if (typeof value === 'object') return value;
  try { return JSON.parse(value); } catch { return null; }
}

router.get('/', asyncHandler(async (req, res) => {
  const [articleCount, animalCount, fieldCount, orderCount, recommendations, recentArticles] = await Promise.all([
    first('SELECT COUNT(*) AS total FROM articles WHERE status = ?', ['published']),
    first('SELECT COUNT(*) AS total FROM animals'),
    first('SELECT COUNT(*) AS total FROM fields'),
    first('SELECT COUNT(*) AS total FROM orders'),
    query('SELECT id, title, priority, target_type FROM recommendations WHERE status = ? ORDER BY FIELD(priority, "high", "medium", "low"), created_at DESC LIMIT 3', ['open']),
    query(`
      SELECT a.id, a.title, a.slug, a.summary, a.image_url, a.usefulness_score,
             c.name AS category_name, c.section,
             (SELECT COUNT(*) FROM comments WHERE article_id = a.id) AS comments_count
      FROM articles a
      LEFT JOIN article_categories c ON c.id = a.category_id
      WHERE a.status = 'published'
      ORDER BY a.updated_at DESC
      LIMIT 3
    `)
  ]);
  res.render('shells/public', {
    title: 'AgroWiki — цифровая экосистема',
    page: 'home',
    viewPath: 'home/index',
    stats: {
      articles: articleCount.total || 0,
      animals: animalCount.total || 0,
      fields: fieldCount.total || 0,
      orders: orderCount.total || 0
    },
    recommendations,
    articles: recentArticles
  });
}));

router.get('/profile', requireAuth, asyncHandler(async (req, res) => {
  const user = req.user;
  const farm = await first('SELECT * FROM farms WHERE user_id = ? LIMIT 1', [user.id]);
  const [
    orders,
    animals,
    fields,
    articles,
    suggestions,
    comments,
    recommendations,
    supplierProfile,
    supplierProducts
  ] = await Promise.all([
    query('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC LIMIT 20', [user.id]),
    farm ? query('SELECT * FROM animals WHERE farm_id = ? ORDER BY updated_at DESC, created_at DESC LIMIT 8', [farm.id]) : [],
    farm ? query(`
      SELECT f.*, cc.crop AS current_crop, cc.variety AS current_variety
      FROM fields f
      LEFT JOIN crop_cycles cc ON cc.id = (SELECT id FROM crop_cycles WHERE field_id = f.id ORDER BY season_year DESC, id DESC LIMIT 1)
      WHERE f.farm_id = ?
      ORDER BY f.updated_at DESC, f.created_at DESC
      LIMIT 8
    `, [farm.id]) : [],
    query('SELECT id, title, slug, status, updated_at FROM articles WHERE author_id = ? ORDER BY updated_at DESC LIMIT 8', [user.id]),
    query('SELECT s.*, a.title AS article_title, a.slug AS article_slug FROM suggestions s JOIN articles a ON a.id = s.article_id WHERE s.user_id = ? ORDER BY s.created_at DESC LIMIT 8', [user.id]),
    query('SELECT c.*, a.title AS article_title, a.slug AS article_slug FROM comments c JOIN articles a ON a.id = c.article_id WHERE c.user_id = ? ORDER BY c.created_at DESC LIMIT 8', [user.id]),
    farm ? query('SELECT * FROM recommendations WHERE farm_id = ? ORDER BY updated_at DESC LIMIT 8', [farm.id]) : [],
    user.roles.includes('supplier') ? first('SELECT * FROM supplier_profiles WHERE user_id = ?', [user.id]) : null,
    user.roles.includes('supplier') ? query('SELECT p.*, c.name AS category_name FROM products p JOIN product_categories c ON c.id = p.category_id WHERE p.supplier_id = ? ORDER BY p.updated_at DESC LIMIT 8', [user.id]) : []
  ]);
  const orderIds = orders.map((order) => order.id);
  const orderItems = orderIds.length
    ? await query(`SELECT * FROM order_items WHERE order_id IN (${orderIds.map(() => '?').join(',')}) ORDER BY order_id, id`, orderIds)
    : [];
  res.render('shells/public', {
    title: 'Профиль — AgroWiki',
    page: 'profile',
    viewPath: 'profile/index',
    farm,
    orders: orders.map((order) => ({ ...order, sellerRequisites: parseJson(order.seller_requisites) })),
    orderItems,
    animals,
    fields,
    articles,
    suggestions,
    comments,
    recommendations,
    supplierProfile,
    supplierProducts
  });
}));

router.post('/profile', requireAuth, asyncHandler(async (req, res) => {
  const data = z.object({
    name: z.string().min(2).max(120),
    phone: z.string().max(40).optional().nullable()
  }).parse(req.body);
  await query('UPDATE users SET name = ?, phone = ? WHERE id = ?', [data.name, data.phone || null, req.user.id]);
  await audit(req, 'update', 'profile', req.user.id, { name: data.name });
  req.flash('success', 'Профиль обновлен.');
  res.redirect('/profile');
}));

router.get('/notifications', requireAuth, asyncHandler(async (req, res) => {
  const notifications = await query('SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 100', [req.user.id]);
  await query('UPDATE notifications SET is_read = 1 WHERE user_id = ? AND is_read = 0', [req.user.id]);
  res.render('shells/public', {
    title: 'Уведомления — AgroWiki',
    page: 'notifications',
    viewPath: 'notifications/index',
    notifications
  });
}));

router.post('/notifications/:id/delete', requireAuth, asyncHandler(async (req, res) => {
  await query('DELETE FROM notifications WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
  res.redirect('/notifications');
}));

router.post('/profile/password', requireAuth, asyncHandler(async (req, res) => {
  const data = z.object({
    current_password: z.string().min(1),
    new_password: z.string().min(6).max(80),
    confirm_password: z.string().min(6).max(80)
  }).parse(req.body);
  if (data.new_password !== data.confirm_password) {
    req.flash('warning', 'Новый пароль и подтверждение не совпадают.');
    return res.redirect('/profile');
  }
  const user = await first('SELECT password_hash FROM users WHERE id = ?', [req.user.id]);
  if (!user || !verifyPassword(data.current_password, user.password_hash)) {
    req.flash('warning', 'Текущий пароль указан неверно.');
    return res.redirect('/profile');
  }
  await query('UPDATE users SET password_hash = ? WHERE id = ?', [hashPassword(data.new_password), req.user.id]);
  await audit(req, 'update_password', 'profile', req.user.id, null);
  req.flash('success', 'Пароль изменен.');
  res.redirect('/profile');
}));

module.exports = router;
