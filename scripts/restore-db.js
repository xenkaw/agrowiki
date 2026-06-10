const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { env, shellMysqlArgs } = require('./db-helpers');

const filePath = process.argv[2];
if (!filePath) {
  console.error('Укажите путь к .sql файлу: npm run db:restore -- storage/backups/file.sql');
  process.exit(1);
}
const resolved = path.resolve(filePath);
if (!fs.existsSync(resolved)) {
  console.error(`Файл не найден: ${resolved}`);
  process.exit(1);
}
const dbName = env.db.name;
const args = shellMysqlArgs(true);
const mysql = spawn('mysql', args, { stdio: ['pipe', 'inherit', 'pipe'] });
fs.createReadStream(resolved).pipe(mysql.stdin);
let stderr = '';
mysql.stderr.on('data', (chunk) => { stderr += chunk.toString(); });
mysql.on('error', (error) => {
  console.error('Не удалось запустить mysql client. Установите MySQL client или импортируйте файл через phpMyAdmin.');
  console.error(error.message);
  process.exit(1);
});
mysql.on('close', (code) => {
  if (code !== 0) {
    console.error(stderr || `mysql завершился с кодом ${code}`);
    process.exit(code || 1);
  }
  console.log(`База ${dbName} восстановлена из ${resolved}`);
});
