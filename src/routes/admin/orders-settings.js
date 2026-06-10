const express = require('express');
const { z } = require('zod');
const { asyncHandler, audit } = require('../../middleware/app');
const { query } = require('../../db');
const { getSiteRequisites, saveSiteRequisites } = require('../../services/requisites.service');
const router = express.Router();

function parseJson(value) {
  if (!value) return null;
  if (typeof value === 'object') return value;
  try { return JSON.parse(value); } catch { return null; }
}

router.get('/admin/orders', asyncHandler(async (req, res) => {
  const orders = await query('SELECT o.*, u.email AS user_email FROM orders o JOIN users u ON u.id = o.user_id ORDER BY o.created_at DESC LIMIT 100');
  const orderItems = orders.length ? await query(`
    SELECT oi.*, sp.organization_name AS supplier_name, sp.unp AS supplier_unp
    FROM order_items oi
    LEFT JOIN products p ON p.id = oi.product_id
    LEFT JOIN supplier_profiles sp ON sp.user_id = p.supplier_id
    WHERE oi.order_id IN (${orders.map(() => '?').join(',')})
    ORDER BY order_id, id
  `, orders.map((order) => order.id)) : [];
  const preparedOrders = orders.map((order) => ({ ...order, sellerRequisites: parseJson(order.seller_requisites) }));
  res.render('shells/workspace', {
    title: 'Заказы — AgroWiki',
    page: 'admin-orders',
    sidebar: 'admin-sidebar',
    viewPath: 'admin/orders',
    orders: preparedOrders,
    orderItems
  });
}));

router.post('/admin/orders/:id/status', asyncHandler(async (req, res) => {
  const status = z.enum(['new','confirmed','packed','delivered','cancelled']).parse(req.body.status);
  await query('UPDATE orders SET status = ? WHERE id = ?', [status, req.params.id]);
  await audit(req, 'update_status', 'order', req.params.id, { status });
  req.flash('success', 'Статус заказа обновлен.');
  res.redirect('/admin/orders');
}));

router.get('/admin/settings', asyncHandler(async (req, res) => {
  const [settings, siteRequisites] = await Promise.all([
    query('SELECT * FROM site_settings WHERE setting_group != "organization" OR setting_group IS NULL ORDER BY setting_key'),
    getSiteRequisites()
  ]);
  res.render('shells/workspace', {
    title: 'Настройки — AgroWiki',
    page: 'admin-settings',
    sidebar: 'admin-sidebar',
    viewPath: 'admin/settings',
    settings,
    siteRequisites
  });
}));

router.post('/admin/settings', asyncHandler(async (req, res) => {
  await saveSiteRequisites(req.body);
  const keys = Array.isArray(req.body.setting_key) ? req.body.setting_key : [req.body.setting_key];
  const values = Array.isArray(req.body.setting_value) ? req.body.setting_value : [req.body.setting_value];
  for (let i = 0; i < keys.length; i++) {
    const key = String(keys[i] || '').trim();
    if (!key) continue;
    await query('INSERT INTO site_settings (setting_key, setting_value, setting_group) VALUES (?, ?, "general") ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)', [key, values[i] || '']);
  }
  if (req.body.new_key) {
    await query('INSERT INTO site_settings (setting_key, setting_value, setting_group) VALUES (?, ?, "general") ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)', [String(req.body.new_key).trim(), req.body.new_value || '']);
  }
  await audit(req, 'update', 'site_settings', null, { count: keys.length });
  req.flash('success', 'Настройки сохранены.');
  res.redirect('/admin/settings');
}));

module.exports = router;
