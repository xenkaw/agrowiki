const express = require('express');
const { requireRole } = require('../middleware/app');
const { ROLE_GROUPS, ROLES } = require('../config/access');

const router = express.Router();

router.use('/moderation', requireRole(...ROLE_GROUPS.moderation));
router.use('/admin', requireRole(ROLES.ADMIN));

router.use(require('./admin/overview'));
router.use(require('./admin/moderation'));
router.use(require('./admin/products'));
router.use(require('./admin/users'));
router.use(require('./admin/roles'));
router.use(require('./admin/suppliers'));
router.use(require('./admin/content'));
router.use(require('./admin/orders-settings'));
router.use(require('./admin/sources-dictionaries'));
router.use(require('./admin/community'));
router.use(require('./admin/farm'));
router.use(require('./admin/store-categories'));
router.use(require('./admin/reference'));

module.exports = router;
