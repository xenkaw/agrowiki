const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;
const uploadRoot = path.join(__dirname, '..', '..', 'storage', 'uploads');

function safeName(value) {
  return String(value || 'file')
    .normalize('NFKD')
    .replace(/[^a-zA-Z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120) || 'file';
}

function extByMime(mime) {
  const map = {
    'image/jpeg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp',
    'image/gif': '.gif',
    'application/pdf': '.pdf'
  };
  return map[mime] || '';
}

function parseHeaderParams(header) {
  const params = {};
  String(header || '').split(';').forEach((part) => {
    const [rawKey, ...rawValue] = part.trim().split('=');
    if (!rawKey || !rawValue.length) return;
    params[rawKey] = rawValue.join('=').trim().replace(/^"|"$/g, '');
  });
  return params;
}

function splitBuffer(buffer, delimiter) {
  const parts = [];
  let start = 0;
  let index;
  while ((index = buffer.indexOf(delimiter, start)) !== -1) {
    parts.push(buffer.slice(start, index));
    start = index + delimiter.length;
  }
  parts.push(buffer.slice(start));
  return parts;
}

function stripCrlf(buffer) {
  let start = 0;
  let end = buffer.length;
  while (buffer[start] === 13 && buffer[start + 1] === 10) start += 2;
  while (end >= 2 && buffer[end - 2] === 13 && buffer[end - 1] === 10) end -= 2;
  if (buffer[start] === 45 && buffer[start + 1] === 45) start += 2;
  if (end >= 2 && buffer[end - 2] === 45 && buffer[end - 1] === 45) end -= 2;
  return buffer.slice(start, end);
}

function parseMultipartBody(buffer, boundary) {
  const body = {};
  const files = {};
  const delimiter = Buffer.from(`--${boundary}`);
  const headerSeparator = Buffer.from('\r\n\r\n');
  const parts = splitBuffer(buffer, delimiter);

  for (const rawPart of parts) {
    let part = stripCrlf(rawPart);
    if (!part.length) continue;
    const headerEnd = part.indexOf(headerSeparator);
    if (headerEnd === -1) continue;
    const headersText = part.slice(0, headerEnd).toString('utf8');
    let content = part.slice(headerEnd + headerSeparator.length);
    content = stripCrlf(content);
    const headers = {};
    headersText.split('\r\n').forEach((line) => {
      const idx = line.indexOf(':');
      if (idx > -1) headers[line.slice(0, idx).trim().toLowerCase()] = line.slice(idx + 1).trim();
    });
    const disposition = headers['content-disposition'];
    if (!disposition) continue;
    const params = parseHeaderParams(disposition);
    const name = params.name;
    if (!name) continue;

    if (params.filename) {
      if (!content.length) continue;
      const mime = headers['content-type'] || 'application/octet-stream';
      const imageTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
      const allowed = name.includes('document') ? [...imageTypes, 'application/pdf'] : imageTypes;
      if (!allowed.includes(mime)) continue;
      const folder = name.includes('product')
        ? 'products'
        : name.includes('animal')
          ? 'animals'
          : name.includes('document')
            ? 'documents'
            : 'articles';
      const targetDir = path.join(uploadRoot, folder);
      fs.mkdirSync(targetDir, { recursive: true });
      const originalExt = path.extname(params.filename).toLowerCase();
      const ext = extByMime(mime);
      if (!ext) continue;
      const filename = `${Date.now()}-${crypto.randomBytes(5).toString('hex')}-${safeName(path.basename(params.filename, originalExt))}${ext}`;
      const diskPath = path.join(targetDir, filename);
      fs.writeFileSync(diskPath, content);
      const file = { originalname: params.filename, filename, path: diskPath, url: `/uploads/${folder}/${filename}`, mimetype: mime, size: content.length };
      // Support multiple files with same field name (e.g. gallery_images)
      if (name.endsWith('[]') || name === 'gallery_images') {
        const key = name.replace(/\[\]$/, '');
        if (!Array.isArray(files[key])) files[key] = [];
        files[key].push(file);
      } else {
        files[name] = file;
      }
    } else {
      body[name] = content.toString('utf8');
    }
  }
  return { body, files };
}

function multipartForm(req, res, next) {
  const type = req.headers['content-type'] || '';
  if (!type.startsWith('multipart/form-data')) return next();
  const boundaryMatch = type.match(/boundary=(?:(?:"([^"]+)")|([^;]+))/i);
  if (!boundaryMatch) return next(Object.assign(new Error('Не удалось прочитать форму.'), { status: 400 }));
  const boundary = boundaryMatch[1] || boundaryMatch[2];
  const chunks = [];
  let total = 0;
  req.on('data', (chunk) => {
    total += chunk.length;
    if (total > MAX_UPLOAD_BYTES) {
      req.destroy(Object.assign(new Error('Файл слишком большой.'), { status: 413 }));
      return;
    }
    chunks.push(chunk);
  });
  req.on('error', next);
  req.on('end', () => {
    try {
      const parsed = parseMultipartBody(Buffer.concat(chunks), boundary);
      req.body = parsed.body;
      req.files = parsed.files;
      next();
    } catch (error) {
      next(error);
    }
  });
}

module.exports = { multipartForm };
