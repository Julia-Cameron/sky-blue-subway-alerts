const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const cors = require('cors');

<<<<<<< HEAD
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/user');
const reportRoutes = require('./routes/report');
const transitRoutes = require('./routes/transit');

// Load .env locally when present; Render injects environment variables directly
dotenv.config();

const app = express();

// Trust proxy headers when running behind Render's load balancer
app.set('trust proxy', 1);

// Middleware
app.use(express.json({ limit: '1mb' }));
app.use(cors());

// Health check endpoint for Render monitoring
app.get('/health', (req, res) => {
  const isDbConnected = mongoose.connection.readyState === 1;
  res.status(isDbConnected ? 200 : 503).json({
    success: isDbConnected,
    service: 'subways-api',
    database: isDbConnected ? 'connected' : 'disconnected',
  });
});

// Root route
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'TTC Commuter Transit Alert API is active and running.',
  });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/transit', transitRoutes);

// 404 handler for unmatched routes (Express 5 compatible)
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found.',
  });
});

// Centralized error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  const statusCode = err.statusCode || err.status || 500;
  res.status(statusCode).json({
    success: false,
    message: process.env.NODE_ENV === 'production' ? 'Internal server error.' : err.message,
  });
});

const PORT = process.env.PORT || 3000;
const MONGO_URL = process.env.MONGO_URL;

let server;

async function startServer() {
  if (!MONGO_URL) {
    console.error('Missing required environment variable: MONGO_URL');
    process.exit(1);
  }

  try {
    await mongoose.connect(MONGO_URL);
    console.log('Connected to MongoDB successfully.');

    server = app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (err) {
    console.error('Failed to connect to MongoDB:', err.message);
    process.exit(1);
  }
}

async function shutdown(signal) {
  console.log(`Received ${signal}. Shutting down gracefully...`);
  try {
    if (server) {
      await new Promise((resolve, reject) => {
        server.close((err) => (err ? reject(err) : resolve()));
      });
    }
    await mongoose.connection.close();
    console.log('Closed HTTP server and MongoDB connection.');
    process.exit(0);
  } catch (err) {
    console.error('Error during shutdown:', err.message);
    process.exit(1);
  }
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

startServer();
=======

const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/user')
const reportRoutes = require('./routes/report');
const moderatorRoutes = require('./routes/moderator');
const transitRoutes = require('./routes/transit')

// 1. Load environment variables from .env file
dotenv.config();

// Initialize Express app
const app = express();

// 2. Middleware
app.use(express.json());
app.use(cors());

// 3. Mount Routes 
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/moderator', moderatorRoutes);
app.use('/api/transit', transitRoutes)

// Basic root test route
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'TTC Commuter Transit Alert API is active and running.'
  });
});

// 4. Database Connection & Server Startup
const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI;

mongoose.connect(MONGO_URI)
  .then(() => {
    console.log('Connected to MongoDB successfully...');

    // Start Express server only after database connection is verified
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to connect to MongoDB:', err.message);
    process.exit(1); // Exit process with failure
  });
>>>>>>> upstream/ndjadi--backend-APIs
