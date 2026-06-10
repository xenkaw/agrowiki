const express = require('express');
const { z } = require('zod');
const { asyncHandler, audit } = require('../../middleware/app');
const { query, first } = require('../../db');
const { slugify } = require('../../core/slugify');

const router = express.Router();

// ════════════════════════════════════════════════════════════════════
// REFERENCE DATA OVERVIEW
// ════════════════════════════════════════════════════════════════════

router.get('/admin/reference', asyncHandler(async (req, res) => {
  const [species, breeds, cropTypes, varieties, soilTypes] = await Promise.all([
    query('SELECT s.*, (SELECT COUNT(*) FROM animal_breeds b WHERE b.species_id = s.id) AS breed_count FROM animal_species s ORDER BY sort_order, name'),
    query('SELECT b.*, s.name AS species_name FROM animal_breeds b LEFT JOIN animal_species s ON s.id = b.species_id ORDER BY s.sort_order, s.name, b.name'),
    query('SELECT c.*, (SELECT COUNT(*) FROM crop_varieties v WHERE v.crop_type_id = c.id) AS variety_count FROM crop_types c ORDER BY sort_order, name'),
    query('SELECT v.*, c.name AS crop_name FROM crop_varieties v LEFT JOIN crop_types c ON c.id = v.crop_type_id ORDER BY c.sort_order, c.name, v.name'),
    query('SELECT * FROM soil_types ORDER BY name')
  ]);
  res.render('shells/workspace', {
    title: 'Справочники — AgroWiki',
    page: 'admin-reference',
    sidebar: 'admin-sidebar',
    viewPath: 'admin/reference',
    species, breeds, cropTypes, varieties, soilTypes
  });
}));

// ── Animal species ───────────────────────────────────────────────────

router.post('/admin/reference/species', asyncHandler(async (req, res) => {
  const data = z.object({
    name: z.string().min(2).max(120),
    icon: z.string().max(40).optional().nullable(),
    description: z.string().max(2000).optional().nullable(),
    sort_order: z.coerce.number().int().optional().default(0)
  }).parse(req.body);
  const slug = slugify(data.name);
  const result = await query('INSERT INTO animal_species (name, slug, icon, description, sort_order) VALUES (?, ?, ?, ?, ?)', [data.name, slug, data.icon || null, data.description || null, data.sort_order]);
  await audit(req, 'create', 'animal_species', result.insertId, data);
  req.flash('success', `Вид «${data.name}» добавлен.`);
  res.redirect('/admin/reference');
}));

router.post('/admin/reference/species/:id', asyncHandler(async (req, res) => {
  const data = z.object({
    name: z.string().min(2).max(120),
    icon: z.string().max(40).optional().nullable(),
    description: z.string().max(2000).optional().nullable(),
    sort_order: z.coerce.number().int().optional().default(0),
    is_active: z.string().optional().nullable()
  }).parse(req.body);
  await query('UPDATE animal_species SET name = ?, icon = ?, description = ?, sort_order = ?, is_active = ? WHERE id = ?', [data.name, data.icon || null, data.description || null, data.sort_order, data.is_active === '1' ? 1 : 0, req.params.id]);
  await audit(req, 'update', 'animal_species', req.params.id, data);
  req.flash('success', 'Изменения сохранены.');
  res.redirect('/admin/reference');
}));

router.post('/admin/reference/species/:id/delete', asyncHandler(async (req, res) => {
  await query('DELETE FROM animal_species WHERE id = ?', [req.params.id]);
  await audit(req, 'delete', 'animal_species', req.params.id, null);
  req.flash('success', 'Вид удалён.');
  res.redirect('/admin/reference');
}));

// ── Animal breeds ────────────────────────────────────────────────────

router.post('/admin/reference/breeds', asyncHandler(async (req, res) => {
  const data = z.object({
    species_id: z.coerce.number().int().positive(),
    name: z.string().min(2).max(120),
    productivity_type: z.enum(['dairy','meat','egg','wool','universal','other']).default('other'),
    notes: z.string().max(2000).optional().nullable()
  }).parse(req.body);
  const result = await query('INSERT INTO animal_breeds (species_id, name, productivity_type, notes) VALUES (?, ?, ?, ?)', [data.species_id, data.name, data.productivity_type, data.notes || null]);
  await audit(req, 'create', 'animal_breed', result.insertId, data);
  req.flash('success', `Порода «${data.name}» добавлена.`);
  res.redirect('/admin/reference');
}));

router.post('/admin/reference/breeds/:id/delete', asyncHandler(async (req, res) => {
  await query('DELETE FROM animal_breeds WHERE id = ?', [req.params.id]);
  await audit(req, 'delete', 'animal_breed', req.params.id, null);
  req.flash('success', 'Порода удалена.');
  res.redirect('/admin/reference');
}));

router.post('/admin/reference/breeds/:id/toggle', asyncHandler(async (req, res) => {
  await query('UPDATE animal_breeds SET is_active = 1 - is_active WHERE id = ?', [req.params.id]);
  await audit(req, 'toggle', 'animal_breed', req.params.id, null);
  res.redirect('/admin/reference');
}));

// ── Crop types ───────────────────────────────────────────────────────

router.post('/admin/reference/crop-types', asyncHandler(async (req, res) => {
  const data = z.object({
    name: z.string().min(2).max(120),
    category: z.enum(['grain','technical','vegetable','fodder','fruit','other']).default('other'),
    icon: z.string().max(40).optional().nullable(),
    description: z.string().max(2000).optional().nullable(),
    sort_order: z.coerce.number().int().optional().default(0)
  }).parse(req.body);
  const slug = slugify(data.name);
  const result = await query('INSERT INTO crop_types (name, slug, category, icon, description, sort_order) VALUES (?, ?, ?, ?, ?, ?)', [data.name, slug, data.category, data.icon || null, data.description || null, data.sort_order]);
  await audit(req, 'create', 'crop_type', result.insertId, data);
  req.flash('success', `Культура «${data.name}» добавлена.`);
  res.redirect('/admin/reference');
}));

router.post('/admin/reference/crop-types/:id/delete', asyncHandler(async (req, res) => {
  await query('DELETE FROM crop_types WHERE id = ?', [req.params.id]);
  await audit(req, 'delete', 'crop_type', req.params.id, null);
  req.flash('success', 'Культура удалена.');
  res.redirect('/admin/reference');
}));

// ── Crop varieties ───────────────────────────────────────────────────

router.post('/admin/reference/varieties', asyncHandler(async (req, res) => {
  const data = z.object({
    crop_type_id: z.coerce.number().int().positive(),
    name: z.string().min(2).max(120),
    notes: z.string().max(2000).optional().nullable()
  }).parse(req.body);
  const result = await query('INSERT INTO crop_varieties (crop_type_id, name, notes) VALUES (?, ?, ?)', [data.crop_type_id, data.name, data.notes || null]);
  await audit(req, 'create', 'crop_variety', result.insertId, data);
  req.flash('success', `Сорт «${data.name}» добавлен.`);
  res.redirect('/admin/reference');
}));

router.post('/admin/reference/varieties/:id/delete', asyncHandler(async (req, res) => {
  await query('DELETE FROM crop_varieties WHERE id = ?', [req.params.id]);
  await audit(req, 'delete', 'crop_variety', req.params.id, null);
  req.flash('success', 'Сорт удалён.');
  res.redirect('/admin/reference');
}));

// ── Soil types ───────────────────────────────────────────────────────

router.post('/admin/reference/soil-types', asyncHandler(async (req, res) => {
  const data = z.object({
    name: z.string().min(2).max(120),
    description: z.string().max(2000).optional().nullable()
  }).parse(req.body);
  const result = await query('INSERT INTO soil_types (name, description) VALUES (?, ?)', [data.name, data.description || null]);
  await audit(req, 'create', 'soil_type', result.insertId, data);
  req.flash('success', `Тип почвы «${data.name}» добавлен.`);
  res.redirect('/admin/reference');
}));

router.post('/admin/reference/soil-types/:id/delete', asyncHandler(async (req, res) => {
  await query('DELETE FROM soil_types WHERE id = ?', [req.params.id]);
  await audit(req, 'delete', 'soil_type', req.params.id, null);
  req.flash('success', 'Тип почвы удалён.');
  res.redirect('/admin/reference');
}));

module.exports = router;
