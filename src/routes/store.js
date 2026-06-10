const express = require('express');
const { z } = require('zod');
const { asyncHandler, requireAuth, audit } = require('../middleware/app');
const { first, query, transaction } = require('../db');
const { getSiteRequisites, flatSiteRequisites } = require('../services/requisites.service');
const router = express.Router();

function ensureCart(req) {
  if (!req.session.cart) req.session.cart = {};
  return req.session.cart;
}

function parseJson(value) {
  if (!value) return null;
  if (typeof value === 'object') return value;
  try { return JSON.parse(value); } catch { return null; }
}

async function buildCart(cart) {
  const ids = Object.keys(cart || {}).map(Number).filter(Boolean);
  if (!ids.length) return { items: [], total: 0 };
  const placeholders = ids.map(() => '?').join(',');
  const products = await query(`
    SELECT p.*, c.name AS category_name
    FROM products p
    JOIN product_categories c ON c.id = p.category_id
    WHERE p.id IN (${placeholders}) AND p.is_active = 1 AND p.moderation_status = 'published'
  `, ids);
  const items = products.map((product) => {
    const requested = Number(cart[product.id]?.quantity || 1);
    const stock = Math.max(0, Number(product.stock_qty || 0));
    const quantity = Math.max(0, Math.min(requested, stock));
    const sum = Number(product.price) * quantity;
    return { product, quantity, sum };
  }).filter((item) => item.quantity > 0);
  return { items, total: items.reduce((sum, item) => sum + item.sum, 0) };
}

router.get('/store', asyncHandler(async (req, res) => {
  const category = String(req.query.category || '');
  const search = String(req.query.q || '').trim();
  const inStock = req.query.in_stock === '1';
  const minPrice = Number(req.query.min_price) || 0;
  const maxPrice = Number(req.query.max_price) || 0;
  const minRating = Number(req.query.min_rating) || 0;
  const supplierFilter = String(req.query.supplier || '');
  const sort = ['price_asc', 'price_desc', 'newest', 'rating', 'popular'].includes(req.query.sort) ? req.query.sort : 'newest';

  const categories = await query(`
    SELECT c.*, (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id AND p.is_active = 1 AND p.moderation_status = 'published') AS product_count
    FROM product_categories c
    ORDER BY c.name
  `);
  const suppliers = await query(`
    SELECT DISTINCT sp.user_id, sp.organization_name
    FROM supplier_profiles sp
    JOIN products p ON p.supplier_id = sp.user_id
    WHERE p.is_active = 1 AND p.moderation_status = 'published' AND sp.status = 'active'
    ORDER BY sp.organization_name
  `);
  const priceRange = await first(`
    SELECT MIN(price) AS min_price, MAX(price) AS max_price
    FROM products WHERE is_active = 1 AND moderation_status = 'published'
  `);

  const params = [];
  let where = "p.is_active = 1 AND p.moderation_status = 'published'";
  if (category) { where += ' AND c.slug = ?'; params.push(category); }
  if (search) { where += ' AND (p.title LIKE ? OR p.description LIKE ?)'; params.push(`%${search}%`, `%${search}%`); }
  if (inStock) { where += ' AND p.stock_qty > 0'; }
  if (minPrice > 0) { where += ' AND p.price >= ?'; params.push(minPrice); }
  if (maxPrice > 0) { where += ' AND p.price <= ?'; params.push(maxPrice); }
  if (supplierFilter) { where += ' AND p.supplier_id = ?'; params.push(Number(supplierFilter)); }
  if (minRating > 0) { where += ' AND COALESCE((SELECT AVG(rating) FROM product_reviews WHERE product_id = p.id AND status = "published"), 0) >= ?'; params.push(minRating); }

  let orderBy;
  if (sort === 'price_asc') orderBy = 'p.price ASC';
  else if (sort === 'price_desc') orderBy = 'p.price DESC';
  else if (sort === 'rating') orderBy = 'avg_rating DESC, review_count DESC';
  else if (sort === 'popular') orderBy = 'review_count DESC, avg_rating DESC';
  else orderBy = 'p.created_at DESC';

  const products = await query(`
    SELECT p.*, c.name AS category_name, c.slug AS category_slug,
      sp.organization_name AS supplier_name, sp.unp AS supplier_unp,
      COALESCE((SELECT AVG(rating) FROM product_reviews WHERE product_id = p.id AND status = 'published'), 0) AS avg_rating,
      (SELECT COUNT(*) FROM product_reviews WHERE product_id = p.id AND status = 'published') AS review_count
    FROM products p
    JOIN product_categories c ON c.id = p.category_id
    LEFT JOIN supplier_profiles sp ON sp.user_id = p.supplier_id
    WHERE ${where}
    ORDER BY ${orderBy}
  `, params);

  res.render('shells/public', {
    title: 'Магазин — AgroWiki',
    page: 'store',
    viewPath: 'store/index',
    categories,
    suppliers,
    priceRange: priceRange || { min_price: 0, max_price: 1000 },
    products,
    category,
    search,
    inStock,
    minPrice,
    maxPrice,
    minRating,
    supplierFilter,
    sort
  });
}));


router.get('/store/products/:slug', asyncHandler(async (req, res) => {
  const product = await first(`
    SELECT p.*, c.name AS category_name, c.slug AS category_slug,
      sp.organization_name AS supplier_name, sp.unp AS supplier_unp,
      COALESCE((SELECT AVG(rating) FROM product_reviews WHERE product_id = p.id AND status = 'published'), 0) AS avg_rating,
      (SELECT COUNT(*) FROM product_reviews WHERE product_id = p.id AND status = 'published') AS review_count
    FROM products p
    JOIN product_categories c ON c.id = p.category_id
    LEFT JOIN supplier_profiles sp ON sp.user_id = p.supplier_id
    WHERE p.slug = ? AND p.is_active = 1 AND p.moderation_status = 'published'
  `, [req.params.slug]);
  if (!product) throw Object.assign(new Error('Товар не найден.'), { status: 404 });
  const [related, reviews, ratingBreakdown, myReview] = await Promise.all([
    query(`
      SELECT p.*, sp.organization_name AS supplier_name,
        COALESCE((SELECT AVG(rating) FROM product_reviews WHERE product_id = p.id AND status = 'published'), 0) AS avg_rating,
        (SELECT COUNT(*) FROM product_reviews WHERE product_id = p.id AND status = 'published') AS review_count
      FROM products p
      LEFT JOIN supplier_profiles sp ON sp.user_id = p.supplier_id
      WHERE p.category_id = ? AND p.id != ? AND p.is_active = 1 AND p.moderation_status = 'published'
      ORDER BY p.created_at DESC LIMIT 4
    `, [product.category_id, product.id]),
    query(`
      SELECT r.*, u.name AS user_name, u.reputation AS user_reputation
      FROM product_reviews r
      JOIN users u ON u.id = r.user_id
      WHERE r.product_id = ? AND r.status = 'published'
      ORDER BY r.created_at DESC
    `, [product.id]),
    query(`
      SELECT rating, COUNT(*) AS count
      FROM product_reviews
      WHERE product_id = ? AND status = 'published'
      GROUP BY rating
    `, [product.id]),
    req.user ? first('SELECT * FROM product_reviews WHERE product_id = ? AND user_id = ?', [product.id, req.user.id]) : null
  ]);
  // Convert rating breakdown to 1-5 map
  const breakdown = { 1:0, 2:0, 3:0, 4:0, 5:0 };
  ratingBreakdown.forEach(r => { breakdown[r.rating] = r.count; });
  res.render('shells/public', {
    title: `${product.title} — AgroWiki`,
    page: 'store',
    viewPath: 'store/product',
    product,
    related,
    reviews,
    ratingBreakdown: breakdown,
    myReview
  });
}));

// ── Product reviews ──
router.post('/store/products/:slug/reviews', requireAuth, asyncHandler(async (req, res) => {
  const product = await first('SELECT id, slug FROM products WHERE slug = ? AND is_active = 1', [req.params.slug]);
  if (!product) throw Object.assign(new Error('Товар не найден.'), { status: 404 });
  const data = z.object({
    rating: z.coerce.number().int().min(1).max(5),
    title: z.string().max(180).optional().nullable(),
    body: z.string().min(5).max(4000)
  }).parse(req.body);
  // Upsert: delete existing then insert
  await query('DELETE FROM product_reviews WHERE product_id = ? AND user_id = ?', [product.id, req.user.id]);
  const result = await query(
    'INSERT INTO product_reviews (product_id, user_id, rating, title, body) VALUES (?, ?, ?, ?, ?)',
    [product.id, req.user.id, data.rating, data.title || null, data.body]
  );
  await audit(req, 'create', 'product_review', result.insertId, { product_id: product.id, rating: data.rating });
  req.flash('success', 'Отзыв опубликован.');
  res.redirect(`/store/products/${product.slug}#reviews`);
}));

router.post('/store/products/:slug/reviews/:reviewId/delete', requireAuth, asyncHandler(async (req, res) => {
  const review = await first('SELECT * FROM product_reviews WHERE id = ?', [req.params.reviewId]);
  if (!review) throw Object.assign(new Error('Отзыв не найден.'), { status: 404 });
  const isOwner = Number(review.user_id) === Number(req.user.id);
  const isAdmin = req.user.roles.includes('admin') || req.user.roles.includes('moderator');
  if (!isOwner && !isAdmin) throw Object.assign(new Error('Доступ запрещён.'), { status: 403 });
  await query('DELETE FROM product_reviews WHERE id = ?', [req.params.reviewId]);
  await audit(req, 'delete', 'product_review', req.params.reviewId, null);
  req.flash('success', 'Отзыв удалён.');
  res.redirect(`/store/products/${req.params.slug}#reviews`);
}));

router.post('/store/cart/:id', requireAuth, asyncHandler(async (req, res) => {
  const product = await first("SELECT id, stock_qty FROM products WHERE id = ? AND is_active = 1 AND moderation_status = 'published'", [req.params.id]);
  if (!product) throw Object.assign(new Error('Товар не найден.'), { status: 404 });
  if (Number(product.stock_qty || 0) <= 0) {
    req.flash('warning', 'Товара нет в наличии.');
    return res.redirect(req.get('referer') || '/store');
  }
  const quantity = Math.max(1, Math.min(Number(req.body.quantity || 1), Number(product.stock_qty || 1)));
  const cart = ensureCart(req);
  const currentQuantity = Number(cart[product.id]?.quantity || 0);
  cart[product.id] = { quantity: Math.min(currentQuantity + quantity, Number(product.stock_qty)) };
  req.session.cart = cart;
  req.flash('success', 'Товар добавлен в корзину.');
  res.redirect(req.get('referer') || '/store');
}));

router.get('/cart', requireAuth, asyncHandler(async (req, res) => {
  const [cartData, siteRequisites] = await Promise.all([
    buildCart(req.session.cart || {}),
    getSiteRequisites()
  ]);
  res.render('shells/public', {
    title: 'Корзина — AgroWiki',
    page: 'cart',
    viewPath: 'store/cart',
    cartData,
    siteRequisites
  });
}));

router.post('/cart/update', requireAuth, asyncHandler(async (req, res) => {
  const cart = ensureCart(req);
  const quantities = req.body.quantity || {};
  const ids = Object.keys(quantities).map(Number).filter(Boolean);
  const stockMap = new Map();
  if (ids.length) {
    const products = await query(`SELECT id, stock_qty FROM products WHERE id IN (${ids.map(() => '?').join(',')}) AND is_active = 1 AND moderation_status = 'published'`, ids);
    products.forEach((product) => stockMap.set(Number(product.id), Number(product.stock_qty || 0)));
  }
  ids.forEach((id) => {
    const stock = stockMap.get(id) || 0;
    const quantity = Number(quantities[id]);
    if (quantity <= 0 || stock <= 0) delete cart[id];
    else cart[id] = { quantity: Math.min(quantity, stock) };
  });
  req.session.cart = cart;
  req.flash('success', 'Корзина обновлена с учетом остатков.');
  res.redirect('/cart');
}));

router.post('/orders', requireAuth, asyncHandler(async (req, res) => {
  const data = z.object({
    customer_name: z.string().min(2).max(160),
    phone: z.string().min(5).max(60),
    customer_email: z.string().email().max(190),
    address: z.string().min(8).max(255),
    delivery_method: z.string().min(3).max(120),
    comment: z.string().max(2000).optional().nullable()
  }).parse({ ...req.body, customer_email: String(req.body.customer_email || '').trim().toLowerCase() });
  const cartData = await buildCart(req.session.cart || {});
  if (!cartData.items.length) {
    req.flash('warning', 'Корзина пуста.');
    return res.redirect('/cart');
  }
  const siteRequisites = flatSiteRequisites(await getSiteRequisites());
  const buyerSnapshot = {
    customer_name: data.customer_name,
    phone: data.phone,
    email: data.customer_email,
    address: data.address,
    delivery_method: data.delivery_method
  };
  const orderId = await transaction(async (connection) => {
    const [order] = await connection.execute(
      'INSERT INTO orders (user_id, total, customer_name, phone, customer_email, address, delivery_method, comment, seller_requisites, buyer_snapshot) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [req.user.id, cartData.total, data.customer_name, data.phone, data.customer_email, data.address, data.delivery_method, data.comment || null, JSON.stringify(siteRequisites), JSON.stringify(buyerSnapshot)]
    );
    for (const item of cartData.items) {
      await connection.execute('INSERT INTO order_items (order_id, product_id, title, price, quantity) VALUES (?, ?, ?, ?, ?)', [order.insertId, item.product.id, item.product.title, item.product.price, item.quantity]);
      await connection.execute('UPDATE products SET stock_qty = GREATEST(stock_qty - ?, 0) WHERE id = ?', [item.quantity, item.product.id]);
    }
    return order.insertId;
  });
  await audit(req, 'create', 'order', orderId, { total: cartData.total });
  req.session.cart = {};
  // Redirect to payment step instead of order list
  res.redirect(`/orders/${orderId}/payment`);
}));

router.get('/orders/:id/payment', requireAuth, asyncHandler(async (req, res) => {
  const order = await first('SELECT * FROM orders WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
  if (!order) throw Object.assign(new Error('Заказ не найден.'), { status: 404 });
  res.render('shells/public', {
    title: `Оплата заказа №${order.id} — AgroWiki`,
    page: 'cart',
    viewPath: 'store/payment',
    order
  });
}));

router.post('/orders/:id/pay', requireAuth, asyncHandler(async (req, res) => {
  const order = await first('SELECT * FROM orders WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
  if (!order) throw Object.assign(new Error('Заказ не найден.'), { status: 404 });

  const { card_number, card_expiry, card_cvc, card_name } = req.body;
  // Simulate card validation
  const cardDigits = (card_number || '').replace(/\D/g, '');
  const expiryMatch = /^(\d{2})\/(\d{2})$/.test((card_expiry || '').trim());
  const cvcOk = /^\d{3,4}$/.test((card_cvc || '').trim());
  const nameOk = (card_name || '').trim().length >= 3;

  if (cardDigits.length < 16 || !expiryMatch || !cvcOk || !nameOk) {
    req.flash('danger', 'Проверьте данные карты: номер, срок действия, CVC и имя держателя.');
    return res.redirect(`/orders/${order.id}/payment`);
  }

  // Simulate processing: mark order as confirmed (payment_status = 'paid')
  await query(
    "UPDATE orders SET status = 'confirmed', updated_at = NOW() WHERE id = ?",
    [order.id]
  );
  await audit(req, 'pay', 'order', order.id, { method: 'card_simulation' });
  req.flash('success', `Оплата прошла успешно! Заказ №${order.id} подтверждён.`);
  res.redirect(`/orders/${order.id}/confirm`);
}));

router.get('/orders/:id/confirm', requireAuth, asyncHandler(async (req, res) => {
  const order = await first('SELECT * FROM orders WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
  if (!order) throw Object.assign(new Error('Заказ не найден.'), { status: 404 });
  const items = await query('SELECT * FROM order_items WHERE order_id = ?', [order.id]);
  res.render('shells/public', {
    title: `Заказ №${order.id} подтверждён — AgroWiki`,
    page: 'cart',
    viewPath: 'store/confirm',
    order,
    items
  });
}));

router.get('/orders', requireAuth, asyncHandler(async (req, res) => {
  const orders = await query('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC', [req.user.id]);
  const orderItems = orders.length
    ? await query(`
      SELECT oi.*, sp.organization_name AS supplier_name, sp.unp AS supplier_unp
      FROM order_items oi
      LEFT JOIN products p ON p.id = oi.product_id
      LEFT JOIN supplier_profiles sp ON sp.user_id = p.supplier_id
      WHERE oi.order_id IN (${orders.map(() => '?').join(',')})
      ORDER BY oi.id
    `, orders.map((order) => order.id))
    : [];
  const preparedOrders = orders.map((order) => ({
    ...order,
    sellerRequisites: parseJson(order.seller_requisites)
  }));
  res.render('shells/public', {
    title: 'Заказы — AgroWiki',
    page: 'store',
    viewPath: 'store/orders',
    orders: preparedOrders,
    orderItems
  });
}));

module.exports = router;
