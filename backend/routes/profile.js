const express = require('express');
const router = express.Router();
const { getProfile, updateProfile, getSearchHistory } = require('../controllers/userController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.get('/', getProfile);
router.put('/', updateProfile);
router.get('/history', getSearchHistory);

module.exports = router;
