require('dotenv').config();
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const morgan = require('morgan');

const connectDB = require('./config/db');
const { errorHandler, notFound } = require('./middleware/errorHandler');
const { generalLimiter } = require('./middleware/rateLimiter');

// Routes
const authRoutes = require('./routes/auth');
const chatRoutes = require('./routes/chat');
const schemeRoutes = require('./routes/schemes');
const adminRoutes = require('./routes/admin');
const profileRoutes = require('./routes/profile');
const { matchSchemesHandler } = require('./controllers/schemeController');
const { validate, matchSchema } = require('./middleware/validate');
const { authenticate } = require('./middleware/auth');
const optionalAuth = (req, res, next) => { const t = req.cookies.accessToken; if (t) return authenticate(req, res, next); next(); };

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'));
}

// General rate limit
app.use('/api', generalLimiter);

// Health check
app.get('/health', (req, res) => {
  res.json({ success: true, message: 'GovIntel API is running.', timestamp: new Date().toISOString() });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/schemes', schemeRoutes);
app.post('/api/match', optionalAuth, validate(matchSchema), matchSchemesHandler);
app.use('/api/admin', adminRoutes);
app.use('/api/profile', profileRoutes);

// 404 and Error Handlers
app.use(notFound);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`[GovIntel] Server running on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode.`);
});

module.exports = app;
