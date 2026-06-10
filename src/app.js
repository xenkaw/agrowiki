const express = require('express');
const session = require('express-session');
const helmet = require('helmet');
const compression = require('compression');

const env = require('./config/env');
const paths = require('./config/paths');
const { attachUser, flash, csrf, locals } = require('./middleware/app');
const { multipartForm } = require('./utils/multipart');
const { mountRoutes } = require('./routes');

function createApp() {
  const app = express();

  app.set('view engine', 'ejs');
  app.set('views', paths.views);
  app.set('trust proxy', 1);

  app.use(helmet({ contentSecurityPolicy: false }));
  app.use(compression());
  app.use(express.urlencoded({ extended: true, limit: '2mb' }));
  app.use(express.json({ limit: '2mb' }));
  app.use(session({
    name: 'agrowiki.sid',
    secret: env.app.secret,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: env.app.isProduction,
      maxAge: 1000 * 60 * 60 * 24 * 7
    }
  }));

  app.use('/assets', express.static(paths.publicAssets));
  app.use('/uploads', express.static(paths.uploads));
  app.use(attachUser, flash, locals, multipartForm, csrf);

  mountRoutes(app);

  app.get('/health', (req, res) => res.json({ status: 'ok' }));

  app.use((req, res) => {
    res.status(404).render('shells/public', {
      title: 'Страница не найдена — AgroWiki',
      page: 'not-found',
      viewPath: 'errors/not-found'
    });
  });

  app.use((error, req, res, next) => {
    // ZodError → flash and redirect back instead of showing raw error page
    if (error?.name === 'ZodError' && !req.path.startsWith('/api')) {
      const messages = error.errors
        .map(e => {
          const field = e.path.join('.');
          const FIELD_NAMES = {
            title: 'Заголовок', summary: 'Краткое описание', content: 'Содержание',
            category_id: 'Раздел', address: 'Адрес', phone: 'Телефон',
            customer_name: 'Получатель', customer_email: 'Email',
            official_url: 'Ссылка', price: 'Цена', stock_qty: 'Количество'
          };
          const label = FIELD_NAMES[field] || field;
          const CODE_MSG = {
            too_small: `«${label}»: слишком короткое значение`,
            too_big: `«${label}»: слишком длинное значение`,
            invalid_string: `«${label}»: недопустимый формат`,
            invalid_type: `«${label}»: обязательное поле`,
            invalid_url: `«${label}»: некорректная ссылка (нужен полный URL)`
          };
          return CODE_MSG[e.code] || `«${label}»: ${e.message}`;
        })
        .join('; ');
      if (req.flash) req.flash('danger', `Ошибка заполнения формы: ${messages}`);
      return res.redirect('back');
    }
    const status = error.status || 500;
    if (req.path.startsWith('/api')) {
      return res.status(status).json({ error: error.message || 'Ошибка сервера' });
    }
    res.status(status).render('shells/public', {
      title: 'Ошибка — AgroWiki',
      page: 'error',
      viewPath: 'errors/error',
      error
    });
  });

  return app;
}

module.exports = { createApp };
