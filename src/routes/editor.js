const express = require('express');
const { z } = require('zod');
const { asyncHandler, requireRole, audit } = require('../middleware/app');
const { first, query, transaction } = require('../db');
const { slugify: makeSlug } = require('../core/slugify');
const { ROLE_GROUPS } = require('../config/access');

const router = express.Router();

router.use('/editor', requireRole(...ROLE_GROUPS.editorial));

const ALLOWED_VIDEO = /^https?:\/\/(www\.)?(youtube\.com\/watch|youtu\.be\/|youtube\.com\/embed|vimeo\.com\/)/;

const editorSchema = z.object({
  title: z.string().min(5).max(220),
  summary: z.string().min(10),
  content: z.string().min(1),
  category_id: z.coerce.number().int().positive(),
  image_url: z.string().max(500).optional().nullable().transform(v => v || null),
  remove_image: z.string().optional().nullable(),
  gallery_urls: z.string().optional().nullable(),
  video_url: z.string().max(500).optional().nullable().transform(v => v || null),
  source_title: z.string().max(255).optional().nullable(),
  source_type: z.string().optional().nullable(),
  official_url: z.union([z.string().url().max(500), z.literal('')])
    .optional().nullable().transform(v => (v === '' ? null : v) || null),
  change_note: z.string().max(255).optional().nullable(),
  is_expert_checked: z.coerce.number().int().min(0).max(1).optional().default(0),
  action: z.enum(['draft', 'publish', 'keep']).optional().default('keep')
});

function parseGallery(raw, uploadedFiles) {
  const fromText = raw
    ? raw.split('\n').map(u => u.trim()).filter(u => /^https?:\/\//.test(u) || u.startsWith('/uploads/'))
    : [];
  const fromFiles = Array.isArray(uploadedFiles)
    ? uploadedFiles.map(f => f.url)
    : (uploadedFiles ? [uploadedFiles.url] : []);
  // Combine: existing URLs from textarea + newly uploaded files
  const combined = [...fromText];
  fromFiles.forEach(url => { if (!combined.includes(url)) combined.push(url); });
  return combined;
}

function safeVideoUrl(url) {
  if (!url) return null;
  return ALLOWED_VIDEO.test(url) ? url : null;
}

router.get('/editor', asyncHandler(async (req, res) => {
  const valid = ['draft', 'pending', 'published', 'hidden', 'rejected'];
  const statusFilter = valid.includes(req.query.status) ? req.query.status : null;

  const params = [];
  let where = '';
  if (statusFilter) { where = 'WHERE a.status = ?'; params.push(statusFilter); }

  const [articles, countRows] = await Promise.all([
    query(`SELECT a.id, a.title, a.summary, a.status, a.updated_at, a.is_expert_checked,
             c.name AS category_name, u.name AS author_name
           FROM articles a
           JOIN article_categories c ON c.id = a.category_id
           JOIN users u ON u.id = a.author_id
           ${where}
           ORDER BY a.updated_at DESC LIMIT 300`, params),
    query('SELECT status, COUNT(*) AS cnt FROM articles GROUP BY status')
  ]);

  const counts = { all: 0, draft: 0, pending: 0, published: 0, hidden: 0, rejected: 0 };
  countRows.forEach(r => {
    if (counts[r.status] !== undefined) counts[r.status] = Number(r.cnt);
    counts.all += Number(r.cnt);
  });

  res.render('shells/workspace', {
    title: 'Редакция — AgroWiki',
    page: 'editor',
    sidebar: 'editor-sidebar',
    viewPath: 'editor/index',
    articles,
    counts,
    statusFilter
  });
}));

router.get('/editor/articles/new', asyncHandler(async (req, res) => {
  const categories = await query('SELECT * FROM article_categories ORDER BY section, name');
  res.render('shells/workspace', {
    title: 'Новая статья — Редакция',
    page: 'editor-new',
    sidebar: 'editor-sidebar',
    viewPath: 'editor/form',
    narrow: true,
    categories,
    article: null,
    sources: []
  });
}));

router.post('/editor/articles', asyncHandler(async (req, res) => {
  const data = editorSchema.parse(req.body);
  const baseSlug = makeSlug(data.title, 'article');
  let slug = baseSlug;
  let idx = 2;
  while (await first('SELECT id FROM articles WHERE slug = ?', [slug])) slug = `${baseSlug}-${idx++}`;

  const imageUrl = (req.files?.article_image?.url) || data.image_url || null;
  const galleryJson = parseGallery(data.gallery_urls, req.files?.gallery_images);
  const videoUrl = safeVideoUrl(data.video_url);
  const status = data.action === 'publish' ? 'published' : 'draft';

  const articleId = await transaction(async (conn) => {
    const [r] = await conn.execute(
      `INSERT INTO articles (category_id, author_id, slug, title, summary, image_url, gallery_json, video_url, content, status, is_expert_checked, usefulness_score, published_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [data.category_id, req.user.id, slug, data.title, data.summary, imageUrl,
       galleryJson.length ? JSON.stringify(galleryJson) : null, videoUrl,
       data.content, status, data.is_expert_checked,
       status === 'published' ? 90 : 0, status === 'published' ? new Date() : null]
    );
    await conn.execute(
      'INSERT INTO article_versions (article_id, user_id, version_no, title, content, change_note) VALUES (?, ?, 1, ?, ?, ?)',
      [r.insertId, req.user.id, data.title, data.content, data.change_note || 'Создание статьи']
    );
    if (data.source_title) {
      await conn.execute(
        'INSERT INTO article_sources (article_id, source_type, title, official_url) VALUES (?, ?, ?, ?)',
        [r.insertId, data.source_type || 'web', data.source_title, data.official_url]
      );
    }
    return r.insertId;
  });

  await audit(req, 'create', 'article', articleId, { title: data.title, status });
  req.flash('success', status === 'published' ? 'Статья опубликована.' : 'Черновик сохранён.');
  res.redirect(`/editor/articles/${articleId}/edit`);
}));

router.get('/editor/articles/:id/edit', asyncHandler(async (req, res) => {
  const article = await first(
    `SELECT a.*, c.name AS category_name FROM articles a
     JOIN article_categories c ON c.id = a.category_id WHERE a.id = ?`, [req.params.id]
  );
  if (!article) throw Object.assign(new Error('Статья не найдена.'), { status: 404 });
  const [categories, sources] = await Promise.all([
    query('SELECT * FROM article_categories ORDER BY section, name'),
    query('SELECT * FROM article_sources WHERE article_id = ? ORDER BY id', [article.id])
  ]);
  res.render('shells/workspace', {
    title: `Редактирование — ${article.title}`,
    page: 'editor-new',
    sidebar: 'editor-sidebar',
    viewPath: 'editor/form',
    narrow: true,
    article,
    categories,
    sources
  });
}));

router.post('/editor/articles/:id', asyncHandler(async (req, res) => {
  const article = await first('SELECT * FROM articles WHERE id = ?', [req.params.id]);
  if (!article) throw Object.assign(new Error('Статья не найдена.'), { status: 404 });

  const data = editorSchema.parse(req.body);
  const imageUrl = data.remove_image
    ? null
    : (req.files?.article_image?.url || data.image_url || article.image_url || null);
  const galleryJson = parseGallery(data.gallery_urls, req.files?.gallery_images);
  const videoUrl = safeVideoUrl(data.video_url);

  let slug = article.slug;
  if (data.title !== article.title) {
    const base = makeSlug(data.title, 'article');
    slug = base;
    let idx = 2;
    while (await first('SELECT id FROM articles WHERE slug = ? AND id != ?', [slug, article.id])) slug = `${base}-${idx++}`;
  }

  let status = article.status;
  if (data.action === 'publish') status = 'published';
  else if (data.action === 'draft') status = 'draft';

  await transaction(async (conn) => {
    await conn.execute(
      `UPDATE articles SET category_id=?, slug=?, title=?, summary=?, image_url=?, gallery_json=?, video_url=?,
       content=?, status=?, is_expert_checked=?,
       usefulness_score = IF(? = 'published' AND usefulness_score = 0, 90, usefulness_score),
       published_at = IF(? = 'published', COALESCE(published_at, NOW()), published_at),
       updated_at = NOW() WHERE id = ?`,
      [data.category_id, slug, data.title, data.summary, imageUrl,
       galleryJson.length ? JSON.stringify(galleryJson) : null, videoUrl,
       data.content, status, data.is_expert_checked, status, status, article.id]
    );
    const [[nv]] = await conn.execute(
      'SELECT COALESCE(MAX(version_no), 0) + 1 AS version_no FROM article_versions WHERE article_id = ?',
      [article.id]
    );
    await conn.execute(
      'INSERT INTO article_versions (article_id, user_id, version_no, title, content, change_note) VALUES (?, ?, ?, ?, ?, ?)',
      [article.id, req.user.id, nv.version_no, data.title, data.content, data.change_note || 'Редактирование']
    );
    if (data.source_title) {
      await conn.execute(
        'INSERT INTO article_sources (article_id, source_type, title, official_url) VALUES (?, ?, ?, ?)',
        [article.id, data.source_type || 'web', data.source_title, data.official_url]
      );
    }
  });

  await audit(req, 'update', 'article', article.id, { title: data.title, status });
  req.flash('success', 'Статья обновлена.');
  res.redirect(`/editor/articles/${article.id}/edit`);
}));

router.post('/editor/articles/:id/status', asyncHandler(async (req, res) => {
  const article = await first('SELECT id FROM articles WHERE id = ?', [req.params.id]);
  if (!article) throw Object.assign(new Error('Статья не найдена.'), { status: 404 });
  const { status } = z.object({
    status: z.enum(['draft', 'published', 'hidden', 'rejected'])
  }).parse(req.body);
  await query(
    `UPDATE articles SET status = ?,
     published_at = IF(? = 'published', COALESCE(published_at, NOW()), published_at),
     updated_at = NOW() WHERE id = ?`,
    [status, status, article.id]
  );
  await audit(req, 'update_status', 'article', article.id, { status });
  req.flash('success', 'Статус обновлён.');
  res.redirect(req.get('referer') || '/editor');
}));

router.post('/editor/articles/:id/sources/:sourceId/delete', asyncHandler(async (req, res) => {
  await query('DELETE FROM article_sources WHERE id = ? AND article_id = ?',
    [req.params.sourceId, req.params.id]);
  req.flash('success', 'Источник удалён.');
  res.redirect(`/editor/articles/${req.params.id}/edit`);
}));

router.get('/editor/articles/:id/preview', asyncHandler(async (req, res) => {
  const article = await first(
    `SELECT a.*, c.name AS category_name, c.section, u.name AS author_name
     FROM articles a
     JOIN article_categories c ON c.id = a.category_id
     JOIN users u ON u.id = a.author_id
     WHERE a.id = ?`, [req.params.id]
  );
  if (!article) throw Object.assign(new Error('Статья не найдена.'), { status: 404 });
  const sources = await query('SELECT * FROM article_sources WHERE article_id = ? ORDER BY id', [article.id]);
  res.render('shells/workspace', {
    title: `Превью — ${article.title}`,
    page: 'editor-new',
    sidebar: 'editor-sidebar',
    viewPath: 'editor/preview',
    article,
    sources
  });
}));

router.get('/editor/articles/:id/versions', asyncHandler(async (req, res) => {
  const article = await first(
    `SELECT a.id, a.title, a.status FROM articles a WHERE a.id = ?`, [req.params.id]
  );
  if (!article) throw Object.assign(new Error('Статья не найдена.'), { status: 404 });
  const versions = await query(
    `SELECT v.*, u.name AS user_name FROM article_versions v
     JOIN users u ON u.id = v.user_id
     WHERE v.article_id = ? ORDER BY v.version_no DESC`, [article.id]
  );
  res.render('shells/workspace', {
    title: `История версий — ${article.title}`,
    page: 'editor-new',
    sidebar: 'editor-sidebar',
    viewPath: 'editor/versions',
    article,
    versions
  });
}));

module.exports = router;
