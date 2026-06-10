const path = require('path');
const env = require('../src/config/env');

function mysqlConnectionConfig(extra = {}) {
  return {
    host: env.db.host,
    port: env.db.port,
    user: env.db.user,
    password: env.db.password,
    charset: 'utf8mb4',
    ...extra
  };
}

function shellMysqlArgs(includeDatabase = true) {
  const args = [
    `--host=${env.db.host}`,
    `--port=${env.db.port}`,
    `--user=${env.db.user}`,
    '--default-character-set=utf8mb4'
  ];
  if (env.db.password) args.push(`--password=${env.db.password}`);
  if (includeDatabase) args.push(env.db.name);
  return args;
}

function backupDirectory() {
  return path.resolve(env.storage.backupDir);
}

function normalizeSchemaDatabase(schema) {
  const dbName = String(env.db.name || 'agrowiki').replace(/`/g, '');
  return schema
    .replace(/^CREATE DATABASE IF NOT EXISTS `[^`]+` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;/m, `CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`)
    .replace(/^USE `[^`]+`;/m, `USE \`${dbName}\`;`);
}

module.exports = { env, mysqlConnectionConfig, shellMysqlArgs, backupDirectory, normalizeSchemaDatabase };
