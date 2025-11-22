import express from 'express';

const router = express.Router();

// GET /health - Health check endpoint
router.get('/', (req, res) => {
  const healthCheck = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development',
    version: '1.0.0',
    service: 'todolou-backend',
  };

  res.status(200).json(healthCheck);
});

// GET /health/ready - Readiness check (for future use with database checks)
router.get('/ready', (req, res) => {
  // TODO: Add database connectivity checks in future
  const readinessCheck = {
    status: 'ready',
    timestamp: new Date().toISOString(),
    checks: {
      server: 'up',
      // database: 'pending', // TODO: Add database check
    },
  };

  res.status(200).json(readinessCheck);
});

export default router;
