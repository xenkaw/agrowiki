const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { env, shellMysqlArgs, backupDirectory } = require('./db-helpers');

const dbName = env.db.name;
const backupDir = backupDirectory();
fs.mkdirSync(backupDir, { recursive: true });
const stamp = new Date().toISOString().replace(/[:.]/g, '-');
const output = path.join(backupDir, `${dbName}_${stamp}.sql`);
const args = [
  ...shellMysqlArgs(false),
  '--single-transaction',
  '--routines',
  '--triggers',
  dbName
];

const dump = spawn('mysqldump', args, { stdio: ['ignore', 'pipe', 'pipe'] });
const file = fs.createWriteStream(output);
dump.stdout.pipe(file);
let stderr = '';
dump.stderr.on('data', (chunk) => { stderr += chunk.toString(); });
dump.on('error', (error) => {
  console.error('Не удалось запустить mysqldump. Установите MySQL client или сделайте экспорт через phpMyAdmin.');
  console.error(error.message);
  process.exit(1);
});
dump.on('close', (code) => {
  file.close();
  if (code !== 0) {
    try { fs.unlinkSync(output); } catch (_) {}
    console.error(stderr || `mysqldump завершился с кодом ${code}`);
    process.exit(code || 1);
  }
  console.log(`Backup сохранен: ${output}`);
});
