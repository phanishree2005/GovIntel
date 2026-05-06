const express = require('express');
const router = express.Router();
const { chat } = require('../controllers/chatController');
const { validate, chatSchema } = require('../middleware/validate');
const { authenticate } = require('../middleware/auth');
const { chatLimiter } = require('../middleware/rateLimiter');

// Authenticate is optional — chat works for guests too
const optionalAuth = (req, res, next) => {
  const token = req.cookies.accessToken;
  if (token) {
    return authenticate(req, res, next);
  }
  next();
};

router.post('/', chatLimiter, optionalAuth, validate(chatSchema), chat);

module.exports = router;
