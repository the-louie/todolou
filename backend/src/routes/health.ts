import express from 'express';
import HealthCheck from '../utils/healthCheck.js';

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

// GET /health/db - Database health check endpoint
router.get('/db', async (req, res) => {
  try {
    const dbHealth = await HealthCheck.performFullHealthCheck();

    const statusCode = dbHealth.overall === 'healthy' ? 200 : 503;

    res.status(statusCode).json({
      status: dbHealth.overall,
      timestamp: new Date().toISOString(),
      checks: dbHealth.checks,
    });
  } catch (error) {
    res.status(503).json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      error: error instanceof Error ? error.message : 'Unknown database health check error',
    });
  }
});

// GET /health/ready - Readiness check with database connectivity
router.get('/ready', async (req, res) => {
  try {
    const dbHealth = await HealthCheck.performFullHealthCheck();

    const readinessCheck = {
      status: dbHealth.overall === 'healthy' ? 'ready' : 'not ready',
      timestamp: new Date().toISOString(),
      checks: {
        server: 'up',
        database: dbHealth.overall === 'healthy' ? 'connected' : 'disconnected',
        databaseDetails: dbHealth.checks,
      },
    };

    const statusCode = dbHealth.overall === 'healthy' ? 200 : 503;
    res.status(statusCode).json(readinessCheck);

  } catch (error) {
    res.status(503).json({
      status: 'not ready',
      timestamp: new Date().toISOString(),
      checks: {
        server: 'up',
        database: 'error',
      },
      error: error instanceof Error ? error.message : 'Database readiness check failed',
    });
  }
});

export default router;
