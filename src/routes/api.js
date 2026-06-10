const express = require('express');
const { z } = require('zod');
const { asyncHandler, requireAuth } = require('../middleware/app');
const { first, query } = require('../db');
const { getOrCreateFarm } = require('../services/farm.service');
const router = express.Router();


router.get('/articles', asyncHandler(async (req, res) => {
  const q = String(req.query.q || '').trim();
  const params = [];
  let where = 'status = "published"';
  if (q) { where += ' AND (title LIKE ? OR summary LIKE ? OR content LIKE ?)'; params.push(`%${q}%`, `%${q}%`, `%${q}%`); }
  const articles = await query(`SELECT id, slug, title, summary, image_url, usefulness_score, updated_at FROM articles WHERE ${where} ORDER BY updated_at DESC LIMIT 50`, params);
  res.json({ data: articles });
}));

router.get('/articles/:id', asyncHandler(async (req, res) => {
  const article = await first('SELECT * FROM articles WHERE id = ? AND status = "published"', [req.params.id]);
  if (!article) return res.status(404).json({ error: 'not_found' });
  res.json({ data: article });
}));

router.get('/animals', requireAuth, asyncHandler(async (req, res) => {
  const farm = await getOrCreateFarm(req.user.id);
  const animals = await query('SELECT * FROM animals WHERE farm_id = ? ORDER BY created_at DESC', [farm.id]);
  res.json({ data: animals });
}));

router.post('/animals', requireAuth, asyncHandler(async (req, res) => {
  const farm = await getOrCreateFarm(req.user.id);
  const data = z.object({ identifier: z.string().min(2), name: z.string().min(2), species: z.string().min(2), breed: z.string().optional(), status: z.string().optional() }).parse(req.body);
  const result = await query('INSERT INTO animals (farm_id, identifier, name, species, breed, status) VALUES (?, ?, ?, ?, ?, ?)', [farm.id, data.identifier, data.name, data.species, data.breed || null, data.status || 'lactation']);
  res.status(201).json({ id: result.insertId });
}));

router.get('/fields', requireAuth, asyncHandler(async (req, res) => {
  const farm = await getOrCreateFarm(req.user.id);
  const fields = await query('SELECT * FROM fields WHERE farm_id = ? ORDER BY created_at DESC', [farm.id]);
  res.json({ data: fields });
}));


router.post('/fields', requireAuth, asyncHandler(async (req, res) => {
  const farm = await getOrCreateFarm(req.user.id);
  const data = z.object({
    name: z.string().min(2),
    code: z.string().optional(),
    area_ha: z.coerce.number().positive(),
    soil_type: z.string().optional(),
    crop: z.string().min(2),
    variety: z.string().optional()
  }).parse(req.body);
  const result = await query('INSERT INTO fields (farm_id, name, code, area_ha, soil_type) VALUES (?, ?, ?, ?, ?)', [farm.id, data.name, data.code || null, data.area_ha, data.soil_type || null]);
  await query('INSERT INTO crop_cycles (field_id, crop, variety, season_year) VALUES (?, ?, ?, YEAR(CURDATE()))', [result.insertId, data.crop, data.variety || null]);
  res.status(201).json({ id: result.insertId });
}));

router.get('/products', asyncHandler(async (req, res) => {
  const products = await query('SELECT id, title, slug, description, price, stock_qty, unit, image_url FROM products WHERE is_active = 1 AND moderation_status = "published" ORDER BY created_at DESC');
  res.json({ data: products });
}));

router.get('/orders', requireAuth, asyncHandler(async (req, res) => {
  const orders = await query('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC', [req.user.id]);
  res.json({ data: orders });
}));

module.exports = router;
