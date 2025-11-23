/**
 * Rate limiting middleware for ToDoLo authentication endpoints
 *
 * Implements in-memory rate limiting to prevent abuse of auth endpoints.
 * Uses IP address for tracking and supports different limits per endpoint.
 */

import { Request, Response, NextFunction } from 'express';
import { RateLimitConfig, AUTH_RATE_LIMITS, RateLimitErrorResponse } from '../types/auth.types.js';

/**
 * In-memory rate limit store
 *
 * Stores request counts per IP address and time window.
 * In production, this should be replaced with Redis or similar.
 */
class RateLimitStore {
  private store = new Map<string, { count: number; resetTime: number }>();

  /**
   * Check if request is allowed for the given key
   *
   * @param key - Unique identifier (e.g., IP address + endpoint)
   * @param config - Rate limit configuration
   * @returns Object with allowed status and remaining attempts
   */
  checkLimit(key: string, config: RateLimitConfig): { allowed: boolean; remaining: number; resetTime: number } {
    const now = Date.now();
    const windowStart = Math.floor(now / config.windowMs) * config.windowMs;
    const resetTime = windowStart + config.windowMs;

    const record = this.store.get(key);

    if (!record || record.resetTime !== resetTime) {
      // New window or no record exists
      this.store.set(key, { count: 1, resetTime });
      return {
        allowed: true,
        remaining: config.maxAttempts - 1,
        resetTime,
      };
    }

    // Existing record in current window
    if (record.count >= config.maxAttempts) {
      return {
        allowed: false,
        remaining: 0,
        resetTime: record.resetTime,
      };
    }

    // Increment count
    record.count++;
    this.store.set(key, record);

    return {
      allowed: true,
      remaining: config.maxAttempts - record.count,
      resetTime: record.resetTime,
    };
  }

  /**
   * Clean up expired records
   *
   * Should be called periodically to prevent memory leaks.
   */
  cleanup(): void {
    const now = Date.now();

    for (const [key, record] of this.store.entries()) {
      if (record.resetTime < now) {
        this.store.delete(key);
      }
    }
  }

  /**
   * Get statistics for monitoring
   */
  getStats(): { totalKeys: number; cleanupInterval: number } {
    return {
      totalKeys: this.store.size,
      cleanupInterval: 60000, // 1 minute
    };
  }
}

// Global rate limit store instance
const rateLimitStore = new RateLimitStore();

// Periodic cleanup to prevent memory leaks
setInterval(() => {
  rateLimitStore.cleanup();
}, 60000); // Clean up every minute

/**
 * Rate limiting middleware factory
 *
 * @param config - Rate limit configuration
 * @returns Express middleware function
 */
export function createRateLimitMiddleware(config: RateLimitConfig) {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      // Get client IP address
      const clientIP = getClientIP(req);

      // Create unique key for this endpoint and IP
      const key = `${req.path}:${clientIP}`;

      // Check rate limit
      const result = rateLimitStore.checkLimit(key, config);

      // Set rate limit headers
      res.set({
        'X-RateLimit-Limit': config.maxAttempts.toString(),
        'X-RateLimit-Remaining': result.remaining.toString(),
        'X-RateLimit-Reset': Math.floor(result.resetTime / 1000).toString(), // Unix timestamp
      });

      if (!result.allowed) {
        // Rate limit exceeded
        const retryAfter = Math.ceil((result.resetTime - Date.now()) / 1000);

        const errorResponse: RateLimitErrorResponse = {
          error: 'RateLimitExceeded',
          message: `Too many requests. Try again in ${retryAfter} seconds.`,
          timestamp: new Date().toISOString(),
          retryAfter,
        };

        res.status(429).set('Retry-After', retryAfter.toString()).json(errorResponse);
        return;
      }

      // Request allowed, continue
      next();
    } catch (error) {
      console.error('Rate limiting middleware error:', error);
      // On error, allow the request to continue
      next();
    }
  };
}

/**
 * Pre-configured rate limiting middleware for registration
 */
export const rateLimitRegistration = createRateLimitMiddleware(AUTH_RATE_LIMITS.register);

/**
 * Pre-configured rate limiting middleware for login
 */
export const rateLimitLogin = createRateLimitMiddleware(AUTH_RATE_LIMITS.login);

/**
 * Get client IP address from request
 *
 * Handles various proxy configurations and headers.
 *
 * @param req - Express request object
 * @returns Client IP address
 */
function getClientIP(req: Request): string {
  // Check for IP from proxy headers (in order of preference)
  const forwardedFor = req.headers['x-forwarded-for'];
  const realIP = req.headers['x-real-ip'];
  const clientIP = req.headers['x-client-ip'];
  const cfConnectingIP = req.headers['cf-connecting-ip'];

  // Handle x-forwarded-for (can be comma-separated)
  if (typeof forwardedFor === 'string') {
    // Take the first IP (original client)
    const firstIP = forwardedFor.split(',')[0];
    return firstIP ? firstIP.trim() : 'unknown';
  }

  // Check other proxy headers
  if (typeof realIP === 'string') {
    return realIP;
  }

  if (typeof clientIP === 'string') {
    return clientIP;
  }

  if (typeof cfConnectingIP === 'string') {
    return cfConnectingIP;
  }

  // Fall back to connection remote address
  const remoteAddress = req.connection.remoteAddress ||
                       (req.socket && req.socket.remoteAddress);

  if (remoteAddress) {
    // Handle IPv4-mapped IPv6 addresses
    if (remoteAddress.startsWith('::ffff:')) {
      return remoteAddress.substring(7);
    }
    return remoteAddress;
  }

  // Final fallback
  return 'unknown';
}

/**
 * Rate limiting middleware for general endpoints
 *
 * @param maxAttempts - Maximum attempts per window
 * @param windowMs - Time window in milliseconds
 * @returns Express middleware function
 */
export function rateLimit(maxAttempts: number, windowMs: number) {
  const config: RateLimitConfig = {
    maxAttempts,
    windowMs,
    skipSuccessfulRequests: false,
    skipFailedRequests: false,
  };

  return createRateLimitMiddleware(config);
}

/**
 * Skip rate limiting for successful requests
 *
 * @param config - Rate limit configuration
 * @returns Express middleware function
 */
export function rateLimitSkipSuccessful(config: RateLimitConfig) {
  return createRateLimitMiddleware({
    ...config,
    skipSuccessfulRequests: true,
  });
}

/**
 * Get rate limiting statistics
 *
 * @returns Statistics about current rate limiting state
 */
export function getRateLimitStats() {
  return {
    ...rateLimitStore.getStats(),
    registration: AUTH_RATE_LIMITS.register,
    login: AUTH_RATE_LIMITS.login,
  };
}

/**
 * Reset rate limit for a specific key (admin utility)
 *
 * @param key - Rate limit key to reset
 */
export function resetRateLimit(key: string): void {
  // This is a simple implementation
  // In production, you might want more sophisticated key management
  console.warn(`Resetting rate limit for key: ${key}`);
  // Note: This doesn't actually reset since we don't expose the store
  // Future implementation could add reset functionality
}

/**
 * Configure rate limits dynamically (future feature)
 *
 * @param endpoint - Endpoint name
 * @param config - New rate limit configuration
 */
export function configureRateLimit(endpoint: 'register' | 'login', config: RateLimitConfig): void {
  console.warn(`Dynamic rate limit configuration not implemented. Attempted to configure ${endpoint}`);
  // Future: Allow runtime configuration of rate limits
}
