const homeRoutes = require('./home');
const authRoutes = require('./auth');
const wikiRoutes = require('./wiki');
const dashboardRoutes = require('./dashboard');
const storeRoutes = require('./store');
const adminRoutes = require('./admin');
const supplierRoutes = require('./supplier');
const editorRoutes = require('./editor');
const apiRoutes = require('./api');
const devRoutes = require('./dev');
const env = require('../config/env');

function mountRoutes(app) {
  app.use('/', homeRoutes);
  app.use('/', authRoutes);
  if (!env.app.isProduction) app.use('/', devRoutes);
  app.use('/wiki', wikiRoutes);
  app.use('/', dashboardRoutes);
  app.use('/', storeRoutes);
  app.use('/', adminRoutes);
  app.use('/', supplierRoutes);
  app.use('/', editorRoutes);
  app.use('/api', apiRoutes);
}

module.exports = { mountRoutes };
