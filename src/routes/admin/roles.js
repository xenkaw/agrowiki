const express = require('express');
const { z } = require('zod');
const { asyncHandler, audit } = require('../../middleware/app');
const { first, query, transaction } = require('../../db');
const router = express.Router();

router.get('/admin/roles', asyncHandler(async (req, res) => {
  const [roles, permissions, links] = await Promise.all([
    query('SELECT r.*, COUNT(ur.user_id) AS users_count FROM roles r LEFT JOIN user_roles ur ON ur.role_id = r.id GROUP BY r.id ORDER BY r.id'),
    query('SELECT * FROM permissions ORDER BY slug'),
    query('SELECT rp.role_id, p.slug FROM role_permissions rp JOIN permissions p ON p.id = rp.permission_id')
  ]);
  const rolePermissions = links.reduce((map, item) => {
    if (!map[item.role_id]) map[item.role_id] = [];
    map[item.role_id].push(item.slug);
    return map;
  }, {});
  res.render('shells/workspace', {
    title: 'Роли и права — AgroWiki',
    page: 'admin-roles',
    sidebar: 'admin-sidebar',
    viewPath: 'admin/roles',
    roles,
    permissions,
    rolePermissions
  });
}));

router.post('/admin/roles/:id/update', asyncHandler(async (req, res) => {
  const role = await first('SELECT * FROM roles WHERE id = ?', [req.params.id]);
  if (!role) throw Object.assign(new Error('Роль не найдена.'), { status: 404 });
  const data = z.object({ name: z.string().min(2).max(120) }).parse(req.body);
  const permissions = Array.isArray(req.body.permissions) ? req.body.permissions : (req.body.permissions ? [req.body.permissions] : []);
  await transaction(async (connection) => {
    await connection.execute('UPDATE roles SET name = ? WHERE id = ?', [data.name, role.id]);
    await connection.execute('DELETE FROM role_permissions WHERE role_id = ?', [role.id]);
    if (permissions.length) {
      const [rows] = await connection.query(`SELECT id FROM permissions WHERE slug IN (${permissions.map(() => '?').join(',')})`, permissions);
      for (const permission of rows) await connection.execute('INSERT INTO role_permissions (role_id, permission_id) VALUES (?, ?)', [role.id, permission.id]);
    }
  });
  await audit(req, 'update', 'role', role.id, { name: data.name, permissions });
  req.flash('success', 'Роль обновлена.');
  res.redirect('/admin/roles');
}));

router.post('/admin/roles/permissions', asyncHandler(async (req, res) => {
  const data = z.object({ slug: z.string().min(3).max(80).regex(/^[a-z0-9_.-]+$/), name: z.string().min(2).max(140) }).parse(req.body);
  const exists = await first('SELECT id FROM permissions WHERE slug = ?', [data.slug]);
  if (exists) {
    req.flash('warning', 'Такое право уже существует.');
    return res.redirect('/admin/roles');
  }
  const result = await query('INSERT INTO permissions (slug, name) VALUES (?, ?)', [data.slug, data.name]);
  await audit(req, 'create', 'permission', result.insertId, data);
  req.flash('success', 'Право добавлено.');
  res.redirect('/admin/roles');
}));

module.exports = router;
