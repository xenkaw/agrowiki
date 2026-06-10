const express = require('express');
const { z } = require('zod');
const { asyncHandler, audit } = require('../../middleware/app');
const { query } = require('../../db');
const router = express.Router();

router.get('/admin/animals', (req, res) => res.redirect('/admin/livestock'));

router.get('/admin/livestock', asyncHandler(async (req, res) => {
  const [animals, farms] = await Promise.all([
    query(`
      SELECT a.*, f.name AS farm_name, u.name AS owner_name,
        (SELECT weight_kg FROM animal_weights aw WHERE aw.animal_id = a.id ORDER BY measured_at DESC, id DESC LIMIT 1) AS last_weight
      FROM animals a
      JOIN farms f ON f.id = a.farm_id
      JOIN users u ON u.id = f.user_id
      ORDER BY a.created_at DESC
      LIMIT 200
    `),
    query('SELECT f.id, f.name, u.name AS owner_name FROM farms f JOIN users u ON u.id = f.user_id ORDER BY f.name')
  ]);
  res.render('shells/workspace', {
    title: 'Учет животных — AgroWiki',
    page: 'admin-livestock',
    sidebar: 'admin-sidebar',
    viewPath: 'admin/livestock',
    animals,
    farms
  });
}));

router.post('/admin/livestock', asyncHandler(async (req, res) => {
  const data = z.object({
    farm_id: z.coerce.number().int().positive(),
    identifier: z.string().min(1).max(80),
    name: z.string().min(1).max(120),
    species: z.string().min(1).max(120),
    breed: z.string().max(120).optional().nullable(),
    birth_date: z.string().optional().nullable(),
    status: z.enum(['calf','replacement','lactation','fattening','dry','sick','sold']),
    weight_kg: z.coerce.number().positive().optional().nullable(),
    notes: z.string().max(5000).optional().nullable()
  }).parse({ ...req.body, weight_kg: req.body.weight_kg || null });
  const photoUrl = req.files?.animal_photo?.url || null;
  const result = await query('INSERT INTO animals (farm_id, identifier, name, species, breed, birth_date, status, photo_url, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)', [data.farm_id, data.identifier, data.name, data.species, data.breed || null, data.birth_date || null, data.status, photoUrl, data.notes || null]);
  if (data.weight_kg) await query('INSERT INTO animal_weights (animal_id, weight_kg, measured_at) VALUES (?, ?, CURDATE())', [result.insertId, data.weight_kg]);
  await audit(req, 'create', 'animal', result.insertId, data);
  req.flash('success', 'Животное добавлено.');
  res.redirect('/admin/livestock');
}));


router.post('/admin/livestock/:id/update', asyncHandler(async (req, res) => {
  const data = z.object({
    farm_id: z.coerce.number().int().positive(),
    identifier: z.string().min(1).max(80),
    name: z.string().min(1).max(120),
    species: z.string().min(1).max(120),
    breed: z.string().max(120).optional().nullable(),
    birth_date: z.string().optional().nullable(),
    status: z.enum(['calf','replacement','lactation','fattening','dry','sick','sold']),
    photo_url: z.string().max(500).optional().nullable(),
    remove_photo: z.string().optional().nullable(),
    notes: z.string().max(5000).optional().nullable()
  }).parse(req.body);
  const rows = await query('SELECT * FROM animals WHERE id = ?', [req.params.id]);
  const animal = rows[0];
  if (!animal) throw Object.assign(new Error('Животное не найдено.'), { status: 404 });
  const photoUrl = data.remove_photo ? null : (req.files?.animal_photo?.url || data.photo_url || animal.photo_url || null);
  await query(
    'UPDATE animals SET farm_id = ?, identifier = ?, name = ?, species = ?, breed = ?, birth_date = ?, status = ?, photo_url = ?, notes = ? WHERE id = ?',
    [data.farm_id, data.identifier, data.name, data.species, data.breed || null, data.birth_date || null, data.status, photoUrl, data.notes || null, animal.id]
  );
  await audit(req, 'update', 'animal', animal.id, { identifier: data.identifier, name: data.name, status: data.status });
  req.flash('success', 'Карточка животного обновлена.');
  res.redirect('/admin/livestock');
}));

router.post('/admin/livestock/:id/status', asyncHandler(async (req, res) => {
  const status = z.enum(['calf','replacement','lactation','fattening','dry','sick','sold']).parse(req.body.status);
  await query('UPDATE animals SET status = ? WHERE id = ?', [status, req.params.id]);
  await audit(req, 'update_status', 'animal', req.params.id, { status });
  req.flash('success', 'Статус животного обновлен.');
  res.redirect('/admin/livestock');
}));

router.get('/admin/fields', asyncHandler(async (req, res) => {
  const [fields, farms] = await Promise.all([
    query(`
      SELECT fld.*, f.name AS farm_name, u.name AS owner_name,
        (SELECT crop FROM crop_cycles cc WHERE cc.field_id = fld.id ORDER BY season_year DESC, id DESC LIMIT 1) AS current_crop,
        (SELECT actual_value FROM harvests h WHERE h.field_id = fld.id ORDER BY harvested_at DESC, id DESC LIMIT 1) AS last_yield
      FROM fields fld
      JOIN farms f ON f.id = fld.farm_id
      JOIN users u ON u.id = f.user_id
      ORDER BY fld.created_at DESC
      LIMIT 200
    `),
    query('SELECT f.id, f.name, u.name AS owner_name FROM farms f JOIN users u ON u.id = f.user_id ORDER BY f.name')
  ]);
  res.render('shells/workspace', {
    title: 'Учет полей — AgroWiki',
    page: 'admin-fields',
    sidebar: 'admin-sidebar',
    viewPath: 'admin/fields',
    fields,
    farms
  });
}));

router.post('/admin/fields', asyncHandler(async (req, res) => {
  const data = z.object({
    farm_id: z.coerce.number().int().positive(),
    name: z.string().min(2).max(160),
    code: z.string().max(80).optional().nullable(),
    area_ha: z.coerce.number().positive(),
    soil_type: z.string().max(120).optional().nullable(),
    crop: z.string().max(160).optional().nullable(),
    variety: z.string().max(160).optional().nullable(),
    planned_yield: z.coerce.number().nonnegative().optional().nullable(),
    notes: z.string().max(5000).optional().nullable()
  }).parse({ ...req.body, planned_yield: req.body.planned_yield || null });
  const result = await query('INSERT INTO fields (farm_id, name, code, area_ha, soil_type, notes) VALUES (?, ?, ?, ?, ?, ?)', [data.farm_id, data.name, data.code || null, data.area_ha, data.soil_type || null, data.notes || null]);
  if (data.crop) await query('INSERT INTO crop_cycles (field_id, crop, variety, season_year, planned_yield) VALUES (?, ?, ?, YEAR(CURDATE()), ?)', [result.insertId, data.crop, data.variety || null, data.planned_yield || null]);
  await audit(req, 'create', 'field', result.insertId, data);
  req.flash('success', 'Поле добавлено.');
  res.redirect('/admin/fields');
}));

router.post('/admin/fields/:id/update', asyncHandler(async (req, res) => {
  const data = z.object({
    name: z.string().min(2).max(160),
    code: z.string().max(80).optional().nullable(),
    area_ha: z.coerce.number().positive(),
    soil_type: z.string().max(120).optional().nullable(),
    notes: z.string().max(5000).optional().nullable()
  }).parse(req.body);
  await query('UPDATE fields SET name = ?, code = ?, area_ha = ?, soil_type = ?, notes = ? WHERE id = ?', [data.name, data.code || null, data.area_ha, data.soil_type || null, data.notes || null, req.params.id]);
  await audit(req, 'update', 'field', req.params.id, data);
  req.flash('success', 'Поле обновлено.');
  res.redirect('/admin/fields');
}));

module.exports = router;
