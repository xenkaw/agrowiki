const express = require('express');
const { requireAuth } = require('../middleware/app');

const router = express.Router();

router.use(['/dashboard', '/animals', '/fields', '/recommendations'], requireAuth);

router.use(require('./dashboard/overview'));
router.use(require('./dashboard/animals'));
router.use(require('./dashboard/fields'));
router.use(require('./dashboard/recommendations'));

module.exports = router;
