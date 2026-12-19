const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const connectDB = require('./db/db');
const authRoutes = require('./routes/auth.routes');
const studyRoutes = require('./routes/study.routes');
const experimentRoutes = require('./routes/experiment.routes');

const app = express();

// Middleware
app.use(cors({
  origin: true,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Auth-Token'],
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logger for database write transparency
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`[API ${req.method}] ${req.originalUrl} -> ${res.statusCode} (${duration}ms)`);
  });
  next();
});

// Health check endpoints (do not require DB connection)
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Cognis backend is running',
  });
});

app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Cognis backend is healthy',
    dbState: mongoose.connection.readyState,
  });
});

app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Cognis backend is healthy',
    dbState: mongoose.connection.readyState,
  });
});

// Ensure MongoDB connection is ready for serverless API requests
app.use('/api', async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    console.error('Database connection failed for request:', req.originalUrl, error.message);
    return res.status(503).json({
      success: false,
      message: 'Database connection failed. Please verify MONGODB_URI and MongoDB Atlas network access.',
    });
  }
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api', studyRoutes);
app.use('/api', experimentRoutes);

// JSON 404 handler for unknown API routes
app.use('/api', (req, res) => {
  res.status(404).json({
    success: false,
    message: `API endpoint not found: ${req.method} ${req.originalUrl}`,
  });
});

// Global JSON error handler (prevents Express HTML error pages on API calls)
app.use((err, req, res, next) => {
  console.error('Unhandled server error:', err);
  if (res.headersSent) {
    return next(err);
  }
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error.',
  });
});

module.exports = app;