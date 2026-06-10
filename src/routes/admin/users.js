const express = require('express');
const { z } = require('zod');
const { asyncHandler, audit } = require('../../middleware/app');
const { first, query, transaction } = require('../../db');
const router = express.Router();

router.get('/admin/users', asyncHandler(async (req, res) => {
  const [users, roles] = await Promise.all([
    query(`
      SELECT u.*, GROUP_CONCAT(r.slug ORDER BY r.slug) AS roles
      FROM users u
      LEFT JOIN user_roles ur ON ur.user_id = u.id
      LEFT JOIN roles r ON r.id = ur.role_id
      GROUP BY u.id
      ORDER BY u.created_at DESC
    `),
    query('SELECT * FROM roles ORDER BY id')
  ]);
  res.render('shells/workspace', {
    title: 'Пользователи — AgroWiki',
    page: 'admin-users',
    sidebar: 'admin-sidebar',
    viewPath: 'admin/users',
    users,
    roles
  });
}));

router.post('/admin/users/:id/profile', asyncHandler(async (req, res) => {
  const user = await first('SELECT id FROM users WHERE id = ?', [req.params.id]);
  if (!user) throw Object.assign(new Error('Пользователь не найден.'), { status: 404 });
  const data = z.object({
    name: z.string().min(2).max(120),
    email: z.string().email().max(190),
    phone: z.string().max(40).optional().nullable(),
    reputation: z.coerce.number().int().min(0).max(100000).optional().default(0),
    email_verified: z.coerce.number().int().min(0).max(1).optional().default(0)
  }).parse({ ...req.body, email: String(req.body.email || '').trim().toLowerCase() });
  const duplicate = await first('SELECT id FROM users WHERE email = ? AND id != ?', [data.email, user.id]);
  if (duplicate) {
    req.flash('warning', 'Этот email уже используется другим пользователем.');
    return res.redirect('/admin/users');
  }
  await query(
    'UPDATE users SET name = ?, email = ?, phone = ?, reputation = ?, email_verified_at = IF(? = 1, COALESCE(email_verified_at, NOW()), NULL) WHERE id = ?',
    [data.name, data.email, data.phone || null, data.reputation, data.email_verified, user.id]
  );
  await audit(req, 'update', 'user', user.id, { name: data.name, email: data.email, reputation: data.reputation, email_verified: data.email_verified });
  req.flash('success', 'Профиль пользователя обновлен.');
  res.redirect('/admin/users');
}));

router.post('/admin/users/:id/status', asyncHandler(async (req, res) => {
  const isActive = z.coerce.number().int().min(0).max(1).parse(req.body.is_active);
  const user = await first('SELECT id FROM users WHERE id = ?', [req.params.id]);
  if (!user) throw Object.assign(new Error('Пользователь не найден.'), { status: 404 });
  if (user.id === req.user.id && isActive === 0) {
    req.flash('warning', 'Нельзя заблокировать текущий административный аккаунт.');
    return res.redirect('/admin/users');
  }
  await query('UPDATE users SET is_active = ? WHERE id = ?', [isActive, user.id]);
  await audit(req, 'update_status', 'user', user.id, { is_active: isActive });
  req.flash('success', 'Статус пользователя обновлен.');
  res.redirect('/admin/users');
}));

router.post('/admin/users/:id/roles', asyncHandler(async (req, res) => {
  const user = await first('SELECT id FROM users WHERE id = ?', [req.params.id]);
  if (!user) throw Object.assign(new Error('Пользователь не найден.'), { status: 404 });
  const roles = Array.isArray(req.body.roles) ? req.body.roles : (req.body.roles ? [req.body.roles] : []);
  if (user.id === req.user.id && !roles.includes('admin')) {
    req.flash('warning', 'Нельзя снять роль администратора с текущего аккаунта.');
    return res.redirect('/admin/users');
  }
  await transaction(async (connection) => {
    await connection.execute('DELETE FROM user_roles WHERE user_id = ?', [user.id]);
    if (roles.length) {
      const [roleRows] = await connection.query(`SELECT id FROM roles WHERE slug IN (${roles.map(() => '?').join(',')})`, roles);
      for (const role of roleRows) await connection.execute('INSERT INTO user_roles (user_id, role_id) VALUES (?, ?)', [user.id, role.id]);
    }
  });
  await audit(req, 'update_roles', 'user', user.id, { roles });
  req.flash('success', 'Роли обновлены.');
  res.redirect('/admin/users');
}));

module.exports = router;
