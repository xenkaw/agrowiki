function slugify(value, fallbackPrefix = 'item') {
  return String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[ё]/g, 'е')
    .replace(/[^a-zа-я0-9]+/gi, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 220) || `${fallbackPrefix}-${Date.now()}`;
}

module.exports = { slugify };
