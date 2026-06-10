const express = require('express');
const { z } = require('zod');
const { asyncHandler, audit } = require('../../middleware/app');
const { first, query, transaction } = require('../../db');
const router = express.Router();

router.get('/admin/comments', asyncHandler(async (req, res) => {
  const comments = await query(`
    SELECT c.*, u.name AS user_name, a.title AS article_title, a.slug AS article_slug
    FROM comments c
    JOIN users u ON u.id = c.user_id
    JOIN articles a ON a.id = c.article_id
    ORDER BY c.created_at DESC
    LIMIT 200
  `);
  res.render('shells/workspace', {
    title: 'Комментарии — AgroWiki',
    page: 'admin-comments',
    sidebar: 'admin-sidebar',
    viewPath: 'admin/comments',
    comments
  });
}));

router.post('/admin/comments/:id/status', asyncHandler(async (req, res) => {
  const status = z.enum(['visible','hidden']).parse(req.body.status);
  await query('UPDATE comments SET status = ? WHERE id = ?', [status, req.params.id]);
  await audit(req, 'update_status', 'comment', req.params.id, { status });
  req.flash('success', 'Комментарий обновлен.');
  res.redirect('/admin/comments');
}));

router.get('/admin/reports', asyncHandler(async (req, res) => {
  const reports = await query(`
    SELECT r.*, u.name AS user_name, u.email AS user_email
    FROM reports r
    JOIN users u ON u.id = r.user_id
    ORDER BY FIELD(r.status, 'new', 'reviewing', 'closed'), r.created_at DESC
    LIMIT 200
  `);
  res.render('shells/workspace', {
    title: 'Жалобы — AgroWiki',
    page: 'admin-reports',
    sidebar: 'admin-sidebar',
    viewPath: 'admin/reports',
    reports
  });
}));

router.post('/admin/reports/:id/action', asyncHandler(async (req, res) => {
  const action = z.enum(['reviewing','close','hide_target','block_user']).parse(req.body.action);
  const report = await first('SELECT * FROM reports WHERE id = ?', [req.params.id]);
  if (!report) throw Object.assign(new Error('Жалоба не найдена.'), { status: 404 });
  await transaction(async (connection) => {
    if (action === 'reviewing') {
      await connection.execute('UPDATE reports SET status = "reviewing" WHERE id = ?', [report.id]);
    } else if (action === 'close') {
      await connection.execute('UPDATE reports SET status = "closed" WHERE id = ?', [report.id]);
    } else if (action === 'hide_target') {
      if (report.target_type === 'article') await connection.execute('UPDATE articles SET status = "archived" WHERE id = ?', [report.target_id]);
      if (report.target_type === 'suggestion') await connection.execute('UPDATE suggestions SET status = "hidden" WHERE id = ?', [report.target_id]);
      if (report.target_type === 'comment') await connection.execute('UPDATE comments SET status = "hidden" WHERE id = ?', [report.target_id]);
      if (report.target_type === 'product') await connection.execute('UPDATE products SET is_active = 0 WHERE id = ?', [report.target_id]);
      await connection.execute('UPDATE reports SET status = "closed" WHERE id = ?', [report.id]);
    } else if (action === 'block_user') {
      let ownerId = null;
      if (report.target_type === 'article') {
        const [rows] = await connection.execute('SELECT author_id AS owner_id FROM articles WHERE id = ?', [report.target_id]);
        ownerId = rows[0]?.owner_id || null;
      }
      if (report.target_type === 'suggestion') {
        const [rows] = await connection.execute('SELECT user_id AS owner_id FROM suggestions WHERE id = ?', [report.target_id]);
        ownerId = rows[0]?.owner_id || null;
      }
      if (report.target_type === 'comment') {
        const [rows] = await connection.execute('SELECT user_id AS owner_id FROM comments WHERE id = ?', [report.target_id]);
        ownerId = rows[0]?.owner_id || null;
      }
      if (report.target_type === 'product') {
        const [rows] = await connection.execute('SELECT supplier_id AS owner_id FROM products WHERE id = ?', [report.target_id]);
        ownerId = rows[0]?.owner_id || null;
      }
      if (ownerId && Number(ownerId) !== Number(req.user.id)) {
        const [ownerRows] = await connection.execute(`
          SELECT u.id, GROUP_CONCAT(r.slug) AS roles
          FROM users u
          LEFT JOIN user_roles ur ON ur.user_id = u.id
          LEFT JOIN roles r ON r.id = ur.role_id
          WHERE u.id = ?
          GROUP BY u.id
        `, [ownerId]);
        const ownerRoles = ownerRows[0]?.roles ? ownerRows[0].roles.split(',') : [];
        if (!ownerRoles.includes('admin')) await connection.execute('UPDATE users SET is_active = 0 WHERE id = ?', [ownerId]);
      }
      await connection.execute('UPDATE reports SET status = "closed" WHERE id = ?', [report.id]);
    }
  });
  await audit(req, 'moderate', 'report', report.id, { action });
  req.flash('success', 'Жалоба обработана.');
  res.redirect('/admin/reports');
}));

router.get('/admin/moderation-log', asyncHandler(async (req, res) => {
  const search = String(req.query.q || '').trim();
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const limit = 50;
  const offset = (page - 1) * limit;
  const moderationActions = ['moderate', 'update_status', 'block_user', 'hide_target', 'report', 'login_block'];
  const actionPlaceholders = moderationActions.map(() => '?').join(',');
  const params = [...moderationActions];
  let extraWhere = '';
  if (search) {
    extraWhere = ' AND (al.action LIKE ? OR al.entity_type LIKE ? OR u.name LIKE ? OR u.email LIKE ? OR al.ip LIKE ?)';
    const like = `%${search}%`;
    params.push(like, like, like, like, like);
  }
  const [logs, countRow] = await Promise.all([
    query(`SELECT al.*, u.name AS user_name, u.email AS user_email FROM audit_logs al LEFT JOIN users u ON u.id = al.user_id WHERE al.action IN (${actionPlaceholders})${extraWhere} ORDER BY al.created_at DESC LIMIT ${limit} OFFSET ${offset}`, params),
    first(`SELECT COUNT(*) AS total FROM audit_logs al LEFT JOIN users u ON u.id = al.user_id WHERE al.action IN (${actionPlaceholders})${extraWhere}`, params)
  ]);
  res.render('shells/workspace', {
    title: 'Журнал модерации — AgroWiki',
    page: 'admin-moderation-log',
    sidebar: 'admin-sidebar',
    viewPath: 'admin/moderation-log',
    logs,
    search,
    currentPage: page,
    totalPages: Math.ceil((countRow?.total || 0) / limit)
  });
}));

router.get('/admin/audit', asyncHandler(async (req, res) => {
  const logs = await query(`
    SELECT al.*, u.name AS user_name, u.email AS user_email
    FROM audit_logs al
    LEFT JOIN users u ON u.id = al.user_id
    ORDER BY al.created_at DESC
    LIMIT 250
  `);
  res.render('shells/workspace', {
    title: 'Журнал действий — AgroWiki',
    page: 'admin-audit',
    sidebar: 'admin-sidebar',
    viewPath: 'admin/audit',
    logs
  });
}));

router.get('/admin/notifications', asyncHandler(async (req, res) => {
  const [notifications, users] = await Promise.all([
    query('SELECT n.*, u.name AS user_name, u.email AS user_email FROM notifications n JOIN users u ON u.id = n.user_id ORDER BY n.created_at DESC LIMIT 200'),
    query('SELECT id, name, email FROM users WHERE is_active = 1 ORDER BY name')
  ]);
  res.render('shells/workspace', {
    title: 'Уведомления — AgroWiki',
    page: 'admin-notifications',
    sidebar: 'admin-sidebar',
    viewPath: 'admin/notifications',
    notifications,
    users
  });
}));

router.post('/admin/notifications', asyncHandler(async (req, res) => {
  const data = z.object({
    user_id: z.string().min(1),
    title: z.string().min(3).max(180),
    body: z.string().max(5000).optional().nullable()
  }).parse(req.body);
  const users = data.user_id === 'all' ? await query('SELECT id FROM users WHERE is_active = 1') : [{ id: Number(data.user_id) }];
  for (const user of users) await query('INSERT INTO notifications (user_id, title, body) VALUES (?, ?, ?)', [user.id, data.title, data.body || null]);
  await audit(req, 'create', 'notification', null, { users: users.length, title: data.title });
  req.flash('success', 'Уведомление сохранено.');
  res.redirect('/admin/notifications');
}));

module.exports = router;
