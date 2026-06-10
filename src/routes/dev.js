const express = require('express');
const { asyncHandler, audit } = require('../middleware/app');
const { first } = require('../db');
const env = require('../config/env');
const router = express.Router();

const DEMO_ACCOUNTS = new Set([
  'admin@agrowiki.local',
  'farmer@agrowiki.local',
  'editor@agrowiki.local',
  'supplier@agrowiki.local',
]);

router.post('/dev/login-as', asyncHandler(async (req, res) => {
  if (env.app.isProduction) {
    const err = new Error('Not found');
    err.status = 404;
    throw err;
  }
  const email = String(req.body.email || '').trim().toLowerCase();
  if (!DEMO_ACCOUNTS.has(email)) {
    const err = new Error('Forbidden');
    err.status = 403;
    throw err;
  }
  const user = await first('SELECT * FROM users WHERE email = ? AND is_active = 1', [email]);
  if (!user) {
    req.flash('danger', 'Demo-аккаунт не найден в базе данных. Запустите db:setup.');
    return res.redirect(safeBack(req));
  }
  req.session.userId = user.id;
  await audit(req, 'dev_login_as', 'user', user.id, { email });
  req.flash('success', `Выполнен вход как ${user.name} (${email.split('@')[0]})`);
  res.redirect(safeBack(req));
}));

function safeBack(req) {
  try {
    const ref = req.get('referer') || '/';
    const url = new URL(ref);
    return url.pathname + (url.search || '');
  } catch {
    return '/';
  }
}

module.exports = router;
