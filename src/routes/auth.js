const crypto = require('crypto');
const express = require('express');
const { z } = require('zod');
const { asyncHandler, audit } = require('../middleware/app');
const { first, query, transaction } = require('../db');
const { hashPassword, verifyPassword } = require('../security');
const router = express.Router();

const registerSchema = z.object({
  name: z.string().min(2).max(120),
  email: z.string().email().max(190),
  phone: z.string().max(40).optional().nullable(),
  password: z.string().min(6).max(80),
  farm_name: z.string().min(2).max(160),
  region: z.string().max(120).optional().nullable()
});

router.get('/login', (req, res) => {
  res.render('shells/public', {
    title: 'Вход — AgroWiki',
    page: 'login',
    viewPath: 'auth/login',
    next: req.query.next || '/dashboard'
  });
});

router.post('/login', asyncHandler(async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  const nextUrl = String(req.body.next || '/dashboard');
  const user = await first('SELECT * FROM users WHERE email = ? AND is_active = 1', [email]);
  if (!user || !verifyPassword(password, user.password_hash)) {
    req.flash('danger', 'Неверный email или пароль.');
    return res.redirect('/login');
  }
  req.session.userId = user.id;
  await audit(req, 'login', 'user', user.id, { email });
  res.redirect(nextUrl.startsWith('/') ? nextUrl : '/dashboard');
}));

router.get('/register', (req, res) => {
  res.render('shells/public', {
    title: 'Регистрация — AgroWiki',
    page: 'register',
    viewPath: 'auth/register'
  });
});

router.post('/register', asyncHandler(async (req, res) => {
  const data = registerSchema.parse({
    name: req.body.name,
    email: String(req.body.email || '').trim().toLowerCase(),
    phone: req.body.phone || null,
    password: req.body.password,
    farm_name: req.body.farm_name,
    region: req.body.region || null
  });
  const exists = await first('SELECT id FROM users WHERE email = ?', [data.email]);
  if (exists) {
    req.flash('warning', 'Пользователь с таким email уже есть.');
    return res.redirect('/register');
  }
  const token = crypto.randomBytes(32).toString('hex');
  const expires = new Date(Date.now() + 24 * 60 * 60 * 1000);
  const userId = await transaction(async (connection) => {
    const [userResult] = await connection.execute(
      'INSERT INTO users (name, email, phone, password_hash) VALUES (?, ?, ?, ?)',
      [data.name, data.email, data.phone, hashPassword(data.password)]
    );
    const [roleRows] = await connection.execute('SELECT id FROM roles WHERE slug = ?', ['user']);
    if (roleRows[0]) await connection.execute('INSERT INTO user_roles (user_id, role_id) VALUES (?, ?)', [userResult.insertId, roleRows[0].id]);
    await connection.execute('INSERT INTO farms (user_id, name, region) VALUES (?, ?, ?)', [userResult.insertId, data.farm_name, data.region]);
    await connection.execute('INSERT INTO email_verification_tokens (user_id, token, expires_at) VALUES (?, ?, ?)', [userResult.insertId, token, expires]);
    return userResult.insertId;
  });
  req.session.userId = userId;
  await audit(req, 'register', 'user', userId, { email: data.email });
  req.flash('warning', `Подтвердите email: /verify/${token}`);
  res.redirect('/dashboard');
}));

router.get('/verify/:token', asyncHandler(async (req, res) => {
  const record = await first('SELECT * FROM email_verification_tokens WHERE token = ? AND used_at IS NULL AND expires_at > NOW()', [req.params.token]);
  if (!record) {
    req.flash('danger', 'Ссылка подтверждения недействительна или истекла.');
    return res.redirect('/dashboard');
  }
  await query('UPDATE users SET email_verified_at = NOW() WHERE id = ?', [record.user_id]);
  await query('UPDATE email_verification_tokens SET used_at = NOW() WHERE id = ?', [record.id]);
  req.flash('success', 'Email подтверждён. Спасибо!');
  res.redirect('/dashboard');
}));

router.post('/logout', (req, res) => {
  req.session.destroy(() => res.redirect('/'));
});

module.exports = router;
