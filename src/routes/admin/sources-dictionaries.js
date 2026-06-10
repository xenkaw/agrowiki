const express = require('express');
const { z } = require('zod');
const { asyncHandler, audit } = require('../../middleware/app');
const { first, query } = require('../../db');
const router = express.Router();

const optionalPositiveInt = z.preprocess((value) => value === '' || value === undefined ? null : value, z.coerce.number().int().positive().nullable().optional());

router.get('/admin/sources', asyncHandler(async (req, res) => {
  const [sources, articleSources, articles] = await Promise.all([
    query('SELECT * FROM reference_sources ORDER BY source_type, title'),
    query(`
      SELECT src.*, a.title AS article_title, a.slug AS article_slug
      FROM article_sources src
      JOIN articles a ON a.id = src.article_id
      ORDER BY src.created_at DESC, src.id DESC
      LIMIT 120
    `),
    query('SELECT id, title FROM articles ORDER BY title LIMIT 200')
  ]);
  res.render('shells/workspace', {
    title: 'Источники — AgroWiki',
    page: 'admin-sources',
    sidebar: 'admin-sidebar',
    viewPath: 'admin/sources',
    sources,
    articleSources,
    articles
  });
}));

const referenceSourceSchema = z.object({
  source_type: z.enum(['tnpa_rb','scientific_article','book','methodical','web']),
  title: z.string().min(3).max(255),
  designation: z.string().max(120).optional().nullable(),
  source_year: z.string().max(20).optional().nullable(),
  source_status: z.string().max(100).optional().nullable(),
  publisher: z.string().max(180).optional().nullable(),
  official_url: z.string().max(500).optional().nullable(),
  note: z.string().max(5000).optional().nullable()
});

router.post('/admin/sources', asyncHandler(async (req, res) => {
  const data = referenceSourceSchema.parse(req.body);
  const result = await query('INSERT INTO reference_sources (source_type, title, designation, source_year, source_status, publisher, official_url, note) VALUES (?, ?, ?, ?, ?, ?, ?, ?)', [data.source_type, data.title, data.designation || null, data.source_year || null, data.source_status || null, data.publisher || null, data.official_url || null, data.note || null]);
  await audit(req, 'create', 'reference_source', result.insertId, data);
  req.flash('success', 'Источник добавлен.');
  res.redirect('/admin/sources');
}));

router.post('/admin/sources/:id/update', asyncHandler(async (req, res) => {
  const data = referenceSourceSchema.parse(req.body);
  const source = await first('SELECT id FROM reference_sources WHERE id = ?', [req.params.id]);
  if (!source) throw Object.assign(new Error('Источник не найден.'), { status: 404 });
  await query('UPDATE reference_sources SET source_type = ?, title = ?, designation = ?, source_year = ?, source_status = ?, publisher = ?, official_url = ?, note = ? WHERE id = ?', [data.source_type, data.title, data.designation || null, data.source_year || null, data.source_status || null, data.publisher || null, data.official_url || null, data.note || null, source.id]);
  await audit(req, 'update', 'reference_source', source.id, data);
  req.flash('success', 'Источник обновлен.');
  res.redirect('/admin/sources');
}));

router.post('/admin/article-sources', asyncHandler(async (req, res) => {
  const data = z.object({
    article_id: z.coerce.number().int().positive(),
    source_id: optionalPositiveInt,
    source_type: z.enum(['tnpa_rb','scientific_article','book','methodical','web']),
    title: z.string().min(3).max(255),
    designation: z.string().max(120).optional().nullable(),
    source_year: z.string().max(20).optional().nullable(),
    source_status: z.string().max(100).optional().nullable(),
    official_url: z.string().max(500).optional().nullable(),
    note: z.string().max(5000).optional().nullable()
  }).parse(req.body);
  const result = await query('INSERT INTO article_sources (article_id, source_id, source_type, title, designation, source_year, source_status, official_url, note) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)', [data.article_id, data.source_id || null, data.source_type, data.title, data.designation || null, data.source_year || null, data.source_status || null, data.official_url || null, data.note || null]);
  await audit(req, 'create', 'article_source', result.insertId, data);
  req.flash('success', 'Источник прикреплен к материалу.');
  res.redirect('/admin/sources');
}));

router.post('/admin/article-sources/:id/update', asyncHandler(async (req, res) => {
  const data = z.object({
    source_type: z.enum(['tnpa_rb','scientific_article','book','methodical','web']),
    title: z.string().min(3).max(255),
    designation: z.string().max(120).optional().nullable(),
    source_year: z.string().max(20).optional().nullable(),
    source_status: z.string().max(100).optional().nullable(),
    official_url: z.string().max(500).optional().nullable(),
    note: z.string().max(5000).optional().nullable()
  }).parse(req.body);
  const item = await first('SELECT id FROM article_sources WHERE id = ?', [req.params.id]);
  if (!item) throw Object.assign(new Error('Источник материала не найден.'), { status: 404 });
  await query('UPDATE article_sources SET source_type = ?, title = ?, designation = ?, source_year = ?, source_status = ?, official_url = ?, note = ? WHERE id = ?', [data.source_type, data.title, data.designation || null, data.source_year || null, data.source_status || null, data.official_url || null, data.note || null, item.id]);
  await audit(req, 'update', 'article_source', item.id, data);
  req.flash('success', 'Источник материала обновлен.');
  res.redirect('/admin/sources');
}));

router.get('/admin/dictionaries', asyncHandler(async (req, res) => {
  const [feeds, inputs, sources] = await Promise.all([
    query('SELECT f.*, s.title AS source_title FROM feed_items f LEFT JOIN reference_sources s ON s.id = f.source_id ORDER BY f.title'),
    query('SELECT i.*, s.title AS source_title FROM agro_inputs i LEFT JOIN reference_sources s ON s.id = i.source_id ORDER BY i.input_type, i.title'),
    query('SELECT id, title FROM reference_sources ORDER BY title')
  ]);
  res.render('shells/workspace', {
    title: 'Справочники — AgroWiki',
    page: 'admin-dictionaries',
    sidebar: 'admin-sidebar',
    viewPath: 'admin/dictionaries',
    feeds,
    inputs,
    sources
  });
}));

router.post('/admin/dictionaries/feed', asyncHandler(async (req, res) => {
  const data = z.object({
    title: z.string().min(2).max(180),
    feed_type: z.enum(['roughage','concentrate','mineral','premix','silage','other']),
    unit: z.string().min(1).max(40),
    nutrient_note: z.string().max(5000).optional().nullable(),
    source_id: optionalPositiveInt,
    is_active: z.coerce.number().int().min(0).max(1).optional().default(1)
  }).parse(req.body);
  const result = await query('INSERT INTO feed_items (title, feed_type, unit, nutrient_note, source_id, is_active) VALUES (?, ?, ?, ?, ?, ?)', [data.title, data.feed_type, data.unit, data.nutrient_note || null, data.source_id || null, data.is_active]);
  await audit(req, 'create', 'feed_item', result.insertId, data);
  req.flash('success', 'Корм добавлен в справочник.');
  res.redirect('/admin/dictionaries');
}));

router.post('/admin/dictionaries/feed/:id/update', asyncHandler(async (req, res) => {
  const data = z.object({
    title: z.string().min(2).max(180),
    feed_type: z.enum(['roughage','concentrate','mineral','premix','silage','other']),
    unit: z.string().min(1).max(40),
    nutrient_note: z.string().max(5000).optional().nullable(),
    source_id: optionalPositiveInt,
    is_active: z.coerce.number().int().min(0).max(1)
  }).parse(req.body);
  await query('UPDATE feed_items SET title = ?, feed_type = ?, unit = ?, nutrient_note = ?, source_id = ?, is_active = ? WHERE id = ?', [data.title, data.feed_type, data.unit, data.nutrient_note || null, data.source_id || null, data.is_active, req.params.id]);
  await audit(req, 'update', 'feed_item', req.params.id, data);
  req.flash('success', 'Корм обновлен.');
  res.redirect('/admin/dictionaries');
}));

router.post('/admin/dictionaries/input', asyncHandler(async (req, res) => {
  const data = z.object({
    title: z.string().min(2).max(180),
    input_type: z.enum(['fertilizer','plant_protection','seed','water','other']),
    unit: z.string().min(1).max(40),
    active_substance: z.string().max(180).optional().nullable(),
    application_note: z.string().max(5000).optional().nullable(),
    source_id: optionalPositiveInt,
    is_active: z.coerce.number().int().min(0).max(1).optional().default(1)
  }).parse(req.body);
  const result = await query('INSERT INTO agro_inputs (title, input_type, unit, active_substance, application_note, source_id, is_active) VALUES (?, ?, ?, ?, ?, ?, ?)', [data.title, data.input_type, data.unit, data.active_substance || null, data.application_note || null, data.source_id || null, data.is_active]);
  await audit(req, 'create', 'agro_input', result.insertId, data);
  req.flash('success', 'Позиция добавлена в справочник.');
  res.redirect('/admin/dictionaries');
}));

router.post('/admin/dictionaries/input/:id/update', asyncHandler(async (req, res) => {
  const data = z.object({
    title: z.string().min(2).max(180),
    input_type: z.enum(['fertilizer','plant_protection','seed','water','other']),
    unit: z.string().min(1).max(40),
    active_substance: z.string().max(180).optional().nullable(),
    application_note: z.string().max(5000).optional().nullable(),
    source_id: optionalPositiveInt,
    is_active: z.coerce.number().int().min(0).max(1)
  }).parse(req.body);
  await query('UPDATE agro_inputs SET title = ?, input_type = ?, unit = ?, active_substance = ?, application_note = ?, source_id = ?, is_active = ? WHERE id = ?', [data.title, data.input_type, data.unit, data.active_substance || null, data.application_note || null, data.source_id || null, data.is_active, req.params.id]);
  await audit(req, 'update', 'agro_input', req.params.id, data);
  req.flash('success', 'Позиция обновлена.');
  res.redirect('/admin/dictionaries');
}));

module.exports = router;
