const express = require('express');
const router = express.Router();
const {
  listSchemes, getScheme, matchSchemesHandler, bookmarkScheme,
  createSchemeHandler, updateSchemeHandler, deleteSchemeHandler, restoreSchemeHandler,
} = require('../controllers/schemeController');
const { validate, matchSchema, schemeSchema } = require('../middleware/validate');
const { authenticate, authorize } = require('../middleware/auth');

const optionalAuth = (req, res, next) => {
  const token = req.cookies.accessToken;
  if (token) return authenticate(req, res, next);
  next();
};

// Public
router.get('/', listSchemes);
router.get('/:id', getScheme);

// Match — optional auth
router.post('/match', optionalAuth, validate(matchSchema), matchSchemesHandler);

// Authenticated
router.post('/bookmark', authenticate, bookmarkScheme);

// Admin only
router.post('/', authenticate, authorize('admin'), validate(schemeSchema), createSchemeHandler);
router.put('/:id', authenticate, authorize('admin'), updateSchemeHandler);
router.delete('/:id', authenticate, authorize('admin'), deleteSchemeHandler);
router.patch('/:id/restore', authenticate, authorize('admin'), restoreSchemeHandler);

module.exports = router;
