const express = require('express');
const { asyncHandler } = require('../../middleware/app');
const { first, query } = require('../../db');
const { getOrCreateFarm } = require('../../services/farm.service');
const router = express.Router();

router.get('/dashboard', asyncHandler(async (req, res) => {
  const farm = await getOrCreateFarm(req.user.id);
  const [animalStats, fieldStats, ordersStats, recommendations, events, operations] = await Promise.all([
    first(`SELECT COUNT(*) AS total, SUM(status = 'lactation') AS lactation, SUM(status = 'sick') AS sick FROM animals WHERE farm_id = ?`, [farm.id]),
    first('SELECT COUNT(*) AS total, COALESCE(SUM(area_ha), 0) AS total_area FROM fields WHERE farm_id = ?', [farm.id]),
    first('SELECT COUNT(*) AS total FROM orders WHERE user_id = ?', [req.user.id]),
    query('SELECT * FROM recommendations WHERE farm_id = ? AND status = "open" ORDER BY FIELD(priority, "high", "medium", "low"), created_at DESC LIMIT 4', [farm.id]),
    query(`SELECT ae.*, a.name AS animal_name FROM animal_events ae JOIN animals a ON a.id = ae.animal_id WHERE a.farm_id = ? ORDER BY ae.event_date DESC LIMIT 5`, [farm.id]),
    query(`SELECT fo.*, f.name AS field_name FROM field_operations fo JOIN fields f ON f.id = fo.field_id WHERE f.farm_id = ? ORDER BY fo.operation_date DESC LIMIT 5`, [farm.id])
  ]);
  res.render('shells/workspace', {
    title: 'Дэшборд хозяйства — AgroWiki',
    page: 'dashboard',
    sidebar: 'dashboard-sidebar',
    viewPath: 'dashboard/index',
    farm,
    animalStats,
    fieldStats,
    ordersStats,
    recommendations,
    events,
    operations
  });
}));

module.exports = router;
