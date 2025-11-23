/**
 * Authentication routes for ToDoLo
 *
 * Defines all authentication endpoints with proper middleware and rate limiting.
 */

import express from 'express';
import {
  registerUser,
  loginUser,
  logoutUser,
  getCurrentUser
} from '../controllers/auth.controller.js';
import { authenticateToken } from '../middleware/auth.middleware.js';
import {
  rateLimitRegistration,
  rateLimitLogin
} from '../middleware/rateLimit.middleware.js';

const router = express.Router();

/**
 * User registration endpoint
 *
 * POST /auth/register
 *
 * Rate limited: 5 attempts per 15 minutes per IP
 */
router.post('/register', rateLimitRegistration, registerUser);

/**
 * User login endpoint
 *
 * POST /auth/login
 *
 * Rate limited: 10 attempts per 15 minutes per IP
 */
router.post('/login', rateLimitLogin, loginUser);

/**
 * User logout endpoint
 *
 * POST /auth/logout
 *
 * Requires authentication (optional - allows logout even with invalid tokens)
 */
router.post('/logout', logoutUser);

/**
 * Get current user information
 *
 * GET /auth/me
 *
 * Requires authentication
 */
router.get('/me', authenticateToken, getCurrentUser);

/**
 * Password reset request endpoint (future feature)
 *
 * POST /auth/forgot-password
 *
 * Rate limited: Uses registration limits (5 attempts per 15 minutes)
 */
// router.post('/forgot-password', rateLimitRegistration, forgotPassword);

/**
 * Password reset confirmation endpoint (future feature)
 *
 * POST /auth/reset-password
 *
 * Requires valid reset token
 */
// router.post('/reset-password', resetPassword);

/**
 * Email verification endpoint (future feature)
 *
 * POST /auth/verify-email
 *
 * Requires authentication
 */
// router.post('/verify-email', authenticateToken, verifyEmail);

/**
 * Resend email verification endpoint (future feature)
 *
 * POST /auth/resend-verification
 *
 * Requires authentication
 * Rate limited: Uses registration limits
 */
// router.post('/resend-verification', authenticateToken, rateLimitRegistration, resendVerification);

/**
 * Change password endpoint (future feature)
 *
 * POST /auth/change-password
 *
 * Requires authentication
 */
// router.post('/change-password', authenticateToken, changePassword);

/**
 * Refresh token endpoint (future feature)
 *
 * POST /auth/refresh
 *
 * Requires valid refresh token
 */
// router.post('/refresh', refreshToken);

/**
 * Health check for auth service (internal)
 *
 * GET /auth/health
 */
router.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'auth',
    timestamp: new Date().toISOString(),
    endpoints: [
      'POST /auth/register',
      'POST /auth/login',
      'POST /auth/logout',
      'GET /auth/me',
    ],
  });
});

export default router;
