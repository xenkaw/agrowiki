const express = require('express');
const { z } = require('zod');
const { asyncHandler, audit } = require('../../middleware/app');
const { first, query } = require('../../db');
const { getOrCreateFarm } = require('../../services/farm.service');
const { getReferenceForFields } = require('../../services/reference.service');
const router = express.Router();

router.get('/fields', asyncHandler(async (req, res) => {
  const farm = await getOrCreateFarm(req.user.id);
  const fields = await query(`
    SELECT f.*, cc.crop, cc.variety, cc.phase, cc.planned_yield
    FROM fields f
    LEFT JOIN crop_cycles cc ON cc.id = (SELECT id FROM crop_cycles WHERE field_id = f.id ORDER BY season_year DESC, id DESC LIMIT 1)
    WHERE f.farm_id = ?
    ORDER BY f.created_at DESC
  `, [farm.id]);
  const refData = await getReferenceForFields();
  res.render('shells/workspace', {
    title: 'Растениеводство — AgroWiki',
    page: 'fields',
    sidebar: 'dashboard-sidebar',
    viewPath: 'dashboard/fields',
    fields,
    refCropTypes: refData.cropTypes,
    refVarieties: refData.varieties,
    refVarietiesByCrop: refData.varietiesByCrop,
    refSoilTypes: refData.soilTypes
  });
}));

router.post('/fields', asyncHandler(async (req, res) => {
  const farm = await getOrCreateFarm(req.user.id);
  const data = z.object({
    name: z.string().min(2).max(160),
    code: z.string().max(80).optional().nullable(),
    area_ha: z.coerce.number().positive(),
    soil_type: z.string().max(120).optional().nullable(),
    crop: z.string().min(2).max(160),
    variety: z.string().max(160).optional().nullable(),
    phase: z.string().max(120).optional().nullable(),
    planned_yield: z.coerce.number().positive().optional().nullable(),
    notes: z.string().optional().nullable()
  }).parse({ ...req.body, planned_yield: req.body.planned_yield || null });
  const result = await query('INSERT INTO fields (farm_id, name, code, area_ha, soil_type, notes) VALUES (?, ?, ?, ?, ?, ?)', [farm.id, data.name, data.code || null, data.area_ha, data.soil_type || null, data.notes || null]);
  await query('INSERT INTO crop_cycles (field_id, crop, variety, season_year, phase, planned_yield) VALUES (?, ?, ?, YEAR(CURDATE()), ?, ?)', [result.insertId, data.crop, data.variety || null, data.phase || null, data.planned_yield || null]);
  await audit(req, 'create', 'field', result.insertId, data);
  req.flash('success', 'Поле сохранено.');
  res.redirect(`/fields/${result.insertId}`);
}));

router.get('/fields/:id', asyncHandler(async (req, res) => {
  const farm = await getOrCreateFarm(req.user.id);
  const field = await first(`
    SELECT f.*, cc.id AS cycle_id, cc.crop, cc.variety, cc.phase, cc.planned_yield
    FROM fields f
    LEFT JOIN crop_cycles cc ON cc.id = (SELECT id FROM crop_cycles WHERE field_id = f.id ORDER BY season_year DESC, id DESC LIMIT 1)
    WHERE f.id = ? AND f.farm_id = ?
  `, [req.params.id, farm.id]);
  if (!field) throw Object.assign(new Error('Поле не найдено.'), { status: 404 });
  const [operations, inputs, harvests] = await Promise.all([
    query('SELECT * FROM field_operations WHERE field_id = ? ORDER BY operation_date DESC, id DESC LIMIT 12', [field.id]),
    query('SELECT * FROM field_inputs WHERE field_id = ? ORDER BY applied_at DESC LIMIT 8', [field.id]),
    query('SELECT * FROM harvests WHERE field_id = ? ORDER BY harvested_at DESC, id DESC LIMIT 6', [field.id])
  ]);
  const refData = await getReferenceForFields();
  res.render('shells/workspace', {
    title: `${field.name} — AgroWiki`,
    page: 'field',
    sidebar: 'dashboard-sidebar',
    viewPath: 'dashboard/field',
    field,
    operations,
    inputs,
    harvests,
    refCropTypes: refData.cropTypes,
    refVarieties: refData.varieties,
    refVarietiesByCrop: refData.varietiesByCrop,
    refSoilTypes: refData.soilTypes,
    refAgroInputs: refData.agroInputs
  });
}));

router.post('/fields/:id/operations', asyncHandler(async (req, res) => {
  const farm = await getOrCreateFarm(req.user.id);
  const field = await first('SELECT id FROM fields WHERE id = ? AND farm_id = ?', [req.params.id, farm.id]);
  if (!field) throw Object.assign(new Error('Поле не найдено.'), { status: 404 });
  const data = z.object({
    operation_type: z.enum(['sowing','treatment','fertilizing','watering','harvesting','inspection','other']),
    operation_date: z.string().min(8),
    title: z.string().min(2).max(180),
    amount: z.string().max(120).optional().nullable(),
    weather_note: z.string().max(255).optional().nullable(),
    notes: z.string().optional().nullable()
  }).parse(req.body);
  const result = await query('INSERT INTO field_operations (field_id, operation_type, operation_date, title, amount, weather_note, notes) VALUES (?, ?, ?, ?, ?, ?, ?)', [field.id, data.operation_type, data.operation_date, data.title, data.amount || null, data.weather_note || null, data.notes || null]);
  await audit(req, 'create', 'field_operation', result.insertId, data);
  req.flash('success', 'Операция добавлена.');
  res.redirect(`/fields/${field.id}`);
}));

router.post('/fields/:id/inputs', asyncHandler(async (req, res) => {
  const farm = await getOrCreateFarm(req.user.id);
  const field = await first('SELECT id FROM fields WHERE id = ? AND farm_id = ?', [req.params.id, farm.id]);
  if (!field) throw Object.assign(new Error('Поле не найдено.'), { status: 404 });
  const data = z.object({
    input_type: z.enum(['fertilizer','plant_protection','seed','water','other']),
    title: z.string().min(2).max(180),
    amount: z.string().min(1).max(120),
    applied_at: z.string().min(8),
    note: z.string().max(2000).optional().nullable()
  }).parse(req.body);
  const result = await query('INSERT INTO field_inputs (field_id, input_type, title, amount, applied_at, note) VALUES (?, ?, ?, ?, ?, ?)', [field.id, data.input_type, data.title, data.amount, data.applied_at, data.note || null]);
  await audit(req, 'create', 'field_input', result.insertId, data);
  req.flash('success', 'Внесение сохранено.');
  res.redirect(`/fields/${field.id}`);
}));

router.post('/fields/:id/harvests', asyncHandler(async (req, res) => {
  const farm = await getOrCreateFarm(req.user.id);
  const field = await first(`
    SELECT f.id, cc.id AS cycle_id FROM fields f
    LEFT JOIN crop_cycles cc ON cc.id = (SELECT id FROM crop_cycles WHERE field_id = f.id ORDER BY season_year DESC, id DESC LIMIT 1)
    WHERE f.id = ? AND f.farm_id = ?
  `, [req.params.id, farm.id]);
  if (!field) throw Object.assign(new Error('Поле не найдено.'), { status: 404 });
  const data = z.object({
    planned_value: z.coerce.number().positive().optional().nullable(),
    actual_value: z.coerce.number().positive().optional().nullable(),
    unit: z.string().min(1).max(40),
    storage_place: z.string().max(180).optional().nullable(),
    harvested_at: z.string().optional().nullable()
  }).parse({ ...req.body, planned_value: req.body.planned_value || null, actual_value: req.body.actual_value || null });
  const result = await query('INSERT INTO harvests (field_id, crop_cycle_id, planned_value, actual_value, unit, storage_place, harvested_at) VALUES (?, ?, ?, ?, ?, ?, ?)', [field.id, field.cycle_id || null, data.planned_value || null, data.actual_value || null, data.unit, data.storage_place || null, data.harvested_at || null]);
  await audit(req, 'create', 'harvest', result.insertId, data);
  req.flash('success', 'Урожайность сохранена.');
  res.redirect(`/fields/${field.id}`);
}));

module.exports = router;
