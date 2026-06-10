const crypto = require('crypto');
const express = require('express');
const { z } = require('zod');
const { asyncHandler, audit } = require('../../middleware/app');
const { first, query, transaction } = require('../../db');
const router = express.Router();

const profileSchema = z.object({
  organization_type: z.enum(['ip', 'ooo', 'farm', 'other']),
  organization_name: z.string().min(2).max(180),
  unp: z.string().min(3).max(40),
  legal_address: z.string().min(5).max(255),
  postal_address: z.string().max(255).optional().nullable(),
  bank_account: z.string().max(120).optional().nullable(),
  bank_name: z.string().max(180).optional().nullable(),
  bank_bic: z.string().max(60).optional().nullable(),
  contact_person: z.string().min(2).max(160),
  contact_position: z.string().max(120).optional().nullable(),
  phone: z.string().min(5).max(60),
  email: z.string().email().max(190),
  status: z.enum(['active', 'paused', 'blocked'])
});

router.get('/admin/suppliers', asyncHandler(async (req, res) => {
  const [applications, supplierProfiles] = await Promise.all([
    query('SELECT a.*, u.name AS reviewer_name FROM supplier_applications a LEFT JOIN users u ON u.id = a.reviewed_by ORDER BY FIELD(a.status, "new", "approved", "rejected"), a.created_at DESC'),
    query('SELECT sp.*, u.name AS user_name, u.email AS user_email FROM supplier_profiles sp JOIN users u ON u.id = sp.user_id ORDER BY sp.updated_at DESC')
  ]);
  res.render('shells/workspace', {
    title: 'Поставщики — AgroWiki',
    page: 'admin-suppliers',
    sidebar: 'admin-sidebar',
    viewPath: 'admin/suppliers',
    applications,
    supplierProfiles
  });
}));

router.post('/admin/suppliers/:id/status', asyncHandler(async (req, res) => {
  const status = z.enum(['approved', 'rejected']).parse(req.body.status);
  const app = await first('SELECT * FROM supplier_applications WHERE id = ?', [req.params.id]);
  if (!app) throw Object.assign(new Error('Заявка не найдена.'), { status: 404 });
  let code = app.invite_code;
  if (status === 'approved' && !code) code = crypto.randomBytes(8).toString('hex').toUpperCase();
  if (status === 'rejected') code = null;
  await transaction(async (connection) => {
    await connection.execute('UPDATE supplier_applications SET status = ?, invite_code = ?, reviewed_by = ?, reviewed_at = NOW() WHERE id = ?', [status, code || null, req.user.id, app.id]);
    if (status === 'approved') {
      const [existing] = await connection.execute('SELECT id FROM supplier_invites WHERE application_id = ? LIMIT 1', [app.id]);
      if (existing[0]) {
        await connection.execute('UPDATE supplier_invites SET email = ?, code = ?, used_by = NULL, used_at = NULL, expires_at = DATE_ADD(NOW(), INTERVAL 30 DAY) WHERE id = ?', [app.email, code, existing[0].id]);
      } else {
        await connection.execute('INSERT INTO supplier_invites (application_id, email, code, expires_at) VALUES (?, ?, ?, DATE_ADD(NOW(), INTERVAL 30 DAY))', [app.id, app.email, code]);
      }
    } else {
      await connection.execute('UPDATE supplier_invites SET expires_at = NOW() WHERE application_id = ? AND used_at IS NULL', [app.id]);
    }
  });
  await audit(req, 'update_status', 'supplier_application', app.id, { status, code });
  req.flash('success', status === 'approved' ? `Заявка одобрена. Код: ${code}` : 'Заявка отклонена.');
  res.redirect('/admin/suppliers');
}));

router.post('/admin/suppliers/profiles/:id/update', asyncHandler(async (req, res) => {
  const data = profileSchema.parse({ ...req.body, email: String(req.body.email || '').trim().toLowerCase() });
  await query(
    `UPDATE supplier_profiles
     SET organization_type = ?, organization_name = ?, unp = ?, legal_address = ?, postal_address = ?,
         bank_account = ?, bank_name = ?, bank_bic = ?, contact_person = ?, contact_position = ?,
         phone = ?, email = ?, status = ?
     WHERE id = ?`,
    [data.organization_type, data.organization_name, data.unp, data.legal_address, data.postal_address || null, data.bank_account || null, data.bank_name || null, data.bank_bic || null, data.contact_person, data.contact_position || null, data.phone, data.email, data.status, req.params.id]
  );
  await audit(req, 'update', 'supplier_profile', req.params.id, { organization_name: data.organization_name, status: data.status });
  req.flash('success', 'Реквизиты поставщика обновлены.');
  res.redirect('/admin/suppliers');
}));

module.exports = router;
