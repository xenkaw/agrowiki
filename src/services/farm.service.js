const { first, query } = require('../db');

async function getOrCreateFarm(userId) {
  let farm = await first('SELECT * FROM farms WHERE user_id = ? LIMIT 1', [userId]);
  if (!farm) {
    const result = await query('INSERT INTO farms (user_id, name, region) VALUES (?, ?, ?)', [userId, 'Мое хозяйство', null]);
    farm = await first('SELECT * FROM farms WHERE id = ?', [result.insertId]);
  }
  return farm;
}

module.exports = { getOrCreateFarm };
