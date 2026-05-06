const express = require('express');
const router = express.Router();
const { getStats, getUsers } = require('../controllers/adminController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate, authorize('admin'));

router.get('/stats', getStats);
router.get('/users', getUsers);

module.exports = router;
