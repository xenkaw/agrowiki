require('dotenv').config();

function numberFromEnv(name, fallback) {
  const raw = process.env[name];
  if (raw === undefined || raw === '') return fallback;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : fallback;
}

const env = {
  app: {
    port: numberFromEnv('APP_PORT', numberFromEnv('PORT', 3000)),
    secret: process.env.APP_SECRET || process.env.SESSION_SECRET || 'local_agrowiki_secret',
    url: process.env.APP_URL || 'http://localhost:3000',
    isProduction: process.env.NODE_ENV === 'production'
  },
  db: {
    host: process.env.DB_HOST || '127.0.0.1',
    port: numberFromEnv('DB_PORT', 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    name: process.env.DB_NAME || 'agrowiki'
  },
  storage: {
    backupDir: process.env.DB_BACKUP_DIR || 'storage/backups'
  }
};

module.exports = env;
