const crypto = require('crypto');

const KEY_LENGTH = 64;

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, KEY_LENGTH).toString('hex');
  return `scrypt:${salt}:${hash}`;
}

function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.startsWith('scrypt:')) return false;
  const [, salt, hash] = storedHash.split(':');
  const hashBuffer = Buffer.from(hash, 'hex');
  const inputBuffer = crypto.scryptSync(password, salt, KEY_LENGTH);
  if (hashBuffer.length !== inputBuffer.length) return false;
  return crypto.timingSafeEqual(hashBuffer, inputBuffer);
}

function createCsrfToken() {
  return crypto.randomBytes(32).toString('hex');
}

function safeJson(value) {
  try { return JSON.stringify(value ?? null); } catch { return null; }
}

module.exports = { hashPassword, verifyPassword, createCsrfToken, safeJson };
