const express = require('express');

const router = express.Router();

router.use(require('./wiki/index'));
router.use(require('./wiki/create'));
router.use(require('./wiki/article'));
router.use(require('./wiki/edit'));
router.use(require('./wiki/interactions'));

module.exports = router;
