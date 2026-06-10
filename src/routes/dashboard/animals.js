const express = require('express');
const { z } = require('zod');
const { asyncHandler, audit } = require('../../middleware/app');
const { first, query } = require('../../db');
const { getOrCreateFarm } = require('../../services/farm.service');
const { getReferenceForAnimals } = require('../../services/reference.service');
const router = express.Router();

router.get('/animals', asyncHandler(async (req, res) => {
  const farm = await getOrCreateFarm(req.user.id);
  const animals = await query(`
    SELECT a.*, aw.weight_kg, ap.value AS today_milk
    FROM animals a
    LEFT JOIN animal_weights aw ON aw.id = (SELECT id FROM animal_weights WHERE animal_id = a.id ORDER BY measured_at DESC, id DESC LIMIT 1)
    LEFT JOIN animal_productivity ap ON ap.id = (SELECT id FROM animal_productivity WHERE animal_id = a.id AND metric = 'milk_l' ORDER BY measured_at DESC, id DESC LIMIT 1)
    WHERE a.farm_id = ?
    ORDER BY a.created_at DESC
  `, [farm.id]);
  const stats = await first(`SELECT COUNT(*) AS total, SUM(status = 'lactation') AS lactation, SUM(status = 'sick') AS sick FROM animals WHERE farm_id = ?`, [farm.id]);
  const refData = await getReferenceForAnimals();
  res.render('shells/workspace', {
    title: 'Животноводство — AgroWiki',
    page: 'animals',
    sidebar: 'dashboard-sidebar',
    viewPath: 'dashboard/animals',
    animals,
    stats,
    refSpecies: refData.species,
    refBreeds: refData.breeds,
    refBreedsBySpecies: refData.breedsBySpecies
  });
}));

router.post('/animals', asyncHandler(async (req, res) => {
  const farm = await getOrCreateFarm(req.user.id);
  const data = z.object({
    identifier: z.string().min(2).max(80),
    name: z.string().min(2).max(120),
    species: z.string().min(2).max(120),
    breed: z.string().max(120).optional().nullable(),
    birth_date: z.string().optional().nullable(),
    status: z.enum(['calf','replacement','lactation','fattening','dry','sick','sold']),
    weight_kg: z.coerce.number().positive().optional().nullable(),
    notes: z.string().optional().nullable()
  }).parse({ ...req.body, weight_kg: req.body.weight_kg || null });
  const photoUrl = req.files?.animal_photo?.url || null;
  const result = await query('INSERT INTO animals (farm_id, identifier, name, species, breed, birth_date, status, photo_url, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)', [farm.id, data.identifier, data.name, data.species, data.breed || null, data.birth_date || null, data.status, photoUrl, data.notes || null]);
  if (data.weight_kg) await query('INSERT INTO animal_weights (animal_id, weight_kg, measured_at) VALUES (?, ?, CURDATE())', [result.insertId, data.weight_kg]);
  await audit(req, 'create', 'animal', result.insertId, data);
  req.flash('success', 'Карточка животного сохранена.');
  res.redirect(`/animals/${result.insertId}`);
}));

router.get('/animals/:id', asyncHandler(async (req, res) => {
  const farm = await getOrCreateFarm(req.user.id);
  const animal = await first('SELECT * FROM animals WHERE id = ? AND farm_id = ?', [req.params.id, farm.id]);
  if (!animal) throw Object.assign(new Error('Животное не найдено.'), { status: 404 });
  const [weights, events, feedingPlans, productivity, documents] = await Promise.all([
    query('SELECT * FROM animal_weights WHERE animal_id = ? ORDER BY measured_at DESC LIMIT 8', [animal.id]),
    query('SELECT * FROM animal_events WHERE animal_id = ? ORDER BY event_date DESC, id DESC LIMIT 12', [animal.id]),
    query('SELECT * FROM feeding_plans WHERE animal_id = ? OR (animal_id IS NULL AND farm_id = ?) ORDER BY created_at DESC LIMIT 6', [animal.id, farm.id]),
    query('SELECT * FROM animal_productivity WHERE animal_id = ? ORDER BY measured_at DESC LIMIT 8', [animal.id]),
    query('SELECT * FROM animal_documents WHERE animal_id = ? ORDER BY created_at DESC LIMIT 8', [animal.id])
  ]);
  const refData = await getReferenceForAnimals();
  res.render('shells/workspace', {
    title: `${animal.name} — AgroWiki`,
    page: 'animal',
    sidebar: 'dashboard-sidebar',
    viewPath: 'dashboard/animal',
    animal,
    weights,
    events,
    feedingPlans,
    productivity,
    documents,
    refSpecies: refData.species,
    refBreeds: refData.breeds,
    refBreedsBySpecies: refData.breedsBySpecies,
    refFeedItems: refData.feedItems
  });
}));


router.post('/animals/:id/profile', asyncHandler(async (req, res) => {
  const farm = await getOrCreateFarm(req.user.id);
  const animal = await first('SELECT * FROM animals WHERE id = ? AND farm_id = ?', [req.params.id, farm.id]);
  if (!animal) throw Object.assign(new Error('Животное не найдено.'), { status: 404 });
  const data = z.object({
    identifier: z.string().min(2).max(80),
    name: z.string().min(2).max(120),
    species: z.string().min(2).max(120),
    breed: z.string().max(120).optional().nullable(),
    birth_date: z.string().optional().nullable(),
    status: z.enum(['calf','replacement','lactation','fattening','dry','sick','sold']),
    notes: z.string().max(5000).optional().nullable(),
    remove_photo: z.string().optional().nullable()
  }).parse(req.body);
  const uploadedPhoto = req.files?.animal_photo?.url || null;
  const photoUrl = data.remove_photo ? null : (uploadedPhoto || animal.photo_url || null);
  await query('UPDATE animals SET identifier = ?, name = ?, species = ?, breed = ?, birth_date = ?, status = ?, photo_url = ?, notes = ? WHERE id = ?', [data.identifier, data.name, data.species, data.breed || null, data.birth_date || null, data.status, photoUrl, data.notes || null, animal.id]);
  await audit(req, 'update', 'animal', animal.id, data);
  req.flash('success', 'Карточка животного обновлена.');
  res.redirect(`/animals/${animal.id}`);
}));

router.post('/animals/:id/events', asyncHandler(async (req, res) => {
  const farm = await getOrCreateFarm(req.user.id);
  const animal = await first('SELECT id FROM animals WHERE id = ? AND farm_id = ?', [req.params.id, farm.id]);
  if (!animal) throw Object.assign(new Error('Животное не найдено.'), { status: 404 });
  const data = z.object({
    event_type: z.enum(['vaccination','treatment','inspection','calving','insemination','disease','weight_gain','milk','disposal','other']),
    event_date: z.string().min(8),
    title: z.string().min(2).max(180),
    description: z.string().optional().nullable()
  }).parse(req.body);
  const result = await query('INSERT INTO animal_events (animal_id, event_type, event_date, title, description) VALUES (?, ?, ?, ?, ?)', [animal.id, data.event_type, data.event_date, data.title, data.description || null]);
  await audit(req, 'create', 'animal_event', result.insertId, data);
  req.flash('success', 'Событие добавлено.');
  res.redirect(`/animals/${animal.id}`);
}));

router.post('/animals/:id/weights', asyncHandler(async (req, res) => {
  const farm = await getOrCreateFarm(req.user.id);
  const animal = await first('SELECT id FROM animals WHERE id = ? AND farm_id = ?', [req.params.id, farm.id]);
  if (!animal) throw Object.assign(new Error('Животное не найдено.'), { status: 404 });
  const data = z.object({ weight_kg: z.coerce.number().positive(), measured_at: z.string().min(8), note: z.string().optional().nullable() }).parse(req.body);
  await query('INSERT INTO animal_weights (animal_id, weight_kg, measured_at, note) VALUES (?, ?, ?, ?)', [animal.id, data.weight_kg, data.measured_at, data.note || null]);
  req.flash('success', 'Взвешивание записано.');
  res.redirect(`/animals/${animal.id}`);
}));

router.post('/animals/:id/productivity', asyncHandler(async (req, res) => {
  const farm = await getOrCreateFarm(req.user.id);
  const animal = await first('SELECT id FROM animals WHERE id = ? AND farm_id = ?', [req.params.id, farm.id]);
  if (!animal) throw Object.assign(new Error('Животное не найдено.'), { status: 404 });
  const data = z.object({ metric: z.enum(['milk_l','egg_count','gain_kg']), value: z.coerce.number().positive(), measured_at: z.string().min(8) }).parse(req.body);
  await query('INSERT INTO animal_productivity (animal_id, metric, value, measured_at) VALUES (?, ?, ?, ?)', [animal.id, data.metric, data.value, data.measured_at]);
  req.flash('success', 'Продуктивность записана.');
  res.redirect(`/animals/${animal.id}`);
}));

router.post('/animals/:id/feeding-plans', asyncHandler(async (req, res) => {
  const farm = await getOrCreateFarm(req.user.id);
  const animal = await first('SELECT id FROM animals WHERE id = ? AND farm_id = ?', [req.params.id, farm.id]);
  if (!animal) throw Object.assign(new Error('Животное не найдено.'), { status: 404 });
  const data = z.object({
    title: z.string().min(2).max(180),
    feed_items: z.string().min(2).max(2000),
    norm_text: z.string().min(2).max(1000),
    notes: z.string().max(2000).optional().nullable()
  }).parse(req.body);
  const result = await query('INSERT INTO feeding_plans (farm_id, animal_id, title, feed_items, norm_text, notes) VALUES (?, ?, ?, ?, ?, ?)', [farm.id, animal.id, data.title, data.feed_items, data.norm_text, data.notes || null]);
  await audit(req, 'create', 'feeding_plan', result.insertId, data);
  req.flash('success', 'Рацион сохранен.');
  res.redirect(`/animals/${animal.id}`);
}));

router.post('/animals/:id/documents', asyncHandler(async (req, res) => {
  const farm = await getOrCreateFarm(req.user.id);
  const animal = await first('SELECT id FROM animals WHERE id = ? AND farm_id = ?', [req.params.id, farm.id]);
  if (!animal) throw Object.assign(new Error('Животное не найдено.'), { status: 404 });
  const data = z.object({
    title: z.string().min(2).max(180),
    document_type: z.enum(['analysis','vet_certificate','photo','contract','other']),
    file_url: z.string().max(500).optional().nullable(),
    note: z.string().max(2000).optional().nullable()
  }).parse(req.body);
  const fileUrl = req.files?.document_file?.url || data.file_url || null;
  const result = await query('INSERT INTO animal_documents (animal_id, title, document_type, file_url, note) VALUES (?, ?, ?, ?, ?)', [animal.id, data.title, data.document_type, fileUrl, data.note || null]);
  await audit(req, 'create', 'animal_document', result.insertId, data);
  req.flash('success', 'Документ добавлен.');
  res.redirect(`/animals/${animal.id}`);
}));

module.exports = router;
