const { createCsrfToken, safeJson } = require('../security');
const { first, query } = require('../db');
const { asyncHandler, forbidden } = require('../core/http');
const env = require('../config/env');
const navigation = require('../config/navigation');
const viewHelpers = require('../utils/view');

async function attachUser(req, res, next) {
  try {
    if (req.session.userId) {
      const user = await first(`
        SELECT u.*, GROUP_CONCAT(r.slug) AS roles
        FROM users u
        LEFT JOIN user_roles ur ON ur.user_id = u.id
        LEFT JOIN roles r ON r.id = ur.role_id
        WHERE u.id = ? AND u.is_active = 1
        GROUP BY u.id
      `, [req.session.userId]);
      if (user) {
        user.roles = user.roles ? user.roles.split(',') : [];
        const notifRow = await first('SELECT COUNT(*) AS cnt FROM notifications WHERE user_id = ? AND is_read = 0', [user.id]);
        user.unreadNotifications = Number(notifRow?.cnt || 0);
        req.user = user;
      } else {
        req.session.destroy(() => {});
      }
    }
  } catch (error) {
    return next(error);
  }
  res.locals.currentUser = req.user || null;
  next();
}

function flash(req, res, next) {
  res.locals.flash = req.session.flash || null;
  delete req.session.flash;
  req.flash = (type, message) => { req.session.flash = { type, message }; };
  next();
}

function csrf(req, res, next) {
  if (!req.session.csrfToken) req.session.csrfToken = createCsrfToken();
  res.locals.csrfToken = req.session.csrfToken;
  const safeMethods = ['GET', 'HEAD', 'OPTIONS'];
  if (safeMethods.includes(req.method)) return next();
  if (req.path.startsWith('/api')) return next();
  const submitted = req.body?._csrf || req.get('x-csrf-token');
  if (submitted && submitted === req.session.csrfToken) return next();
  const error = new Error('Сессия формы устарела. Обновите страницу и повторите действие.');
  error.status = 403;
  next(error);
}

const DEV_ACCOUNTS = [
  { email: 'admin@agrowiki.local',    label: 'Админ' },
  { email: 'farmer@agrowiki.local',   label: 'Фермер' },
  { email: 'editor@agrowiki.local',   label: 'Редактор' },
  { email: 'supplier@agrowiki.local', label: 'Поставщик' },
];

function locals(req, res, next) {
  res.locals.page = '';
  res.locals.cartCount = Object.values(req.session.cart || {}).reduce((sum, item) => sum + Number(item.quantity || 0), 0);
  res.locals.appUrl = env.app.url;
  res.locals.navigation = navigation;
  res.locals.isDev = !env.app.isProduction;
  res.locals.devAccounts = env.app.isProduction ? [] : DEV_ACCOUNTS;
  Object.assign(res.locals, viewHelpers);
  next();
}

function requireAuth(req, res, next) {
  if (req.user) return next();
  req.flash('warning', 'Войдите в аккаунт, чтобы продолжить.');
  res.redirect(`/login?next=${encodeURIComponent(req.originalUrl)}`);
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return requireAuth(req, res, next);
    if (roles.some((role) => req.user.roles.includes(role))) return next();
    next(forbidden());
  };
}

async function audit(req, action, entityType, entityId = null, payload = null) {
  await query('INSERT INTO audit_logs (user_id, action, entity_type, entity_id, payload, ip) VALUES (?, ?, ?, ?, ?, ?)', [
    req.user?.id || null,
    action,
    entityType,
    entityId,
    safeJson(payload),
    req.ip
  ]);
}

module.exports = { asyncHandler, attachUser, flash, csrf, locals, requireAuth, requireRole, audit };
