/**
 * JWT Authentication middleware for ToDoLo
 *
 * Validates JWT tokens from cookies or Authorization headers,
 * attaches user data to requests, and handles authentication errors.
 */

import { Request, Response, NextFunction } from 'express';
import { tokenService } from '../services/token.service.js';
import { authService } from '../services/auth.service.js';
import { UserResponse } from '../types/user.types.js';
import { ErrorResponse } from '../types/auth.types.js';

/**
 * Extended Request interface with user data
 */
declare global {
  namespace Express {
    interface Request {
      user?: UserResponse;
      token?: string;
    }
  }
}

/**
 * JWT Authentication middleware
 *
 * Extracts and validates JWT tokens from request headers or cookies.
 * Attaches authenticated user data to the request object.
 *
 * @param req - Express request object
 * @param res - Express response object
 * @param next - Express next function
 */
export async function authenticateToken(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    // Extract token from Authorization header or cookies
    const token = extractTokenFromRequest(req);

    if (!token) {
      return sendAuthError(res, 'No authentication token provided', 401);
    }

    // Validate token
    const userId = authService.validateAuthToken(token);

    if (!userId) {
      return sendAuthError(res, 'Invalid or expired token', 401);
    }

    // Get user data
    const user = await authService.getCurrentUser(userId);

    // Attach user data and token to request
    req.user = user;
    req.token = token;

    // Update last activity (future feature)
    await authService.updateLastActivity(userId);

    next();
  } catch (error) {
    console.error('Authentication middleware error:', error);
    return sendAuthError(res, 'Authentication failed', 500);
  }
}

/**
 * Optional authentication middleware
 *
 * Similar to authenticateToken but doesn't fail if no token is provided.
 * Useful for endpoints that work with or without authentication.
 *
 * @param req - Express request object
 * @param res - Express response object
 * @param next - Express next function
 */
export async function optionalAuthenticateToken(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const token = extractTokenFromRequest(req);

    if (token) {
      const userId = authService.validateAuthToken(token);

      if (userId) {
        const user = await authService.getCurrentUser(userId);
        req.user = user;
        req.token = token;

        // Update last activity (future feature)
        await authService.updateLastActivity(userId);
      }
    }

    next();
  } catch (error) {
    // For optional auth, we don't fail on errors
    console.warn('Optional authentication error (continuing):', error);
    next();
  }
}

/**
 * Admin-only authentication middleware (future feature)
 *
 * Currently just validates authentication. In the future, this could
 * check for admin roles/permissions.
 *
 * @param req - Express request object
 * @param res - Express response object
 * @param next - Express next function
 */
export async function authenticateAdmin(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  // First authenticate the user
  await authenticateToken(req, res, next);

  // Future: Check for admin permissions
  // For MVP, any authenticated user can access admin routes
  // This could be enhanced with role-based access control later
}

/**
 * Extract JWT token from request
 *
 * Checks Authorization header first, then falls back to cookies.
 *
 * @param req - Express request object
 * @returns Token string or null if not found
 */
function extractTokenFromRequest(req: Request): string | null {
  // Try Authorization header first (Bearer token)
  const authHeader = req.headers.authorization;
  const headerToken = tokenService.extractTokenFromHeader(authHeader);

  if (headerToken) {
    return headerToken;
  }

  // Fall back to cookies
  const cookieToken = tokenService.extractTokenFromCookies(req.cookies);

  if (cookieToken) {
    return cookieToken;
  }

  return null;
}

/**
 * Send authentication error response
 *
 * @param res - Express response object
 * @param message - Error message
 * @param statusCode - HTTP status code
 */
function sendAuthError(
  res: Response,
  message: string,
  statusCode: number = 401
): void {
  const errorResponse: ErrorResponse = {
    error: 'AuthenticationError',
    message,
    timestamp: new Date().toISOString(),
  };

  res.status(statusCode).json(errorResponse);
}

/**
 * Check if request has valid authentication
 *
 * Utility function for conditional logic based on authentication status.
 *
 * @param req - Express request object
 * @returns True if request has authenticated user
 */
export function isAuthenticated(req: Request): boolean {
  return !!req.user;
}

/**
 * Get authenticated user ID from request
 *
 * @param req - Express request object
 * @returns User ID or null if not authenticated
 */
export function getAuthenticatedUserId(req: Request): string | null {
  return req.user?.id || null;
}

/**
 * Require authentication with custom error message
 *
 * @param req - Express request object
 * @param res - Express response object
 * @param next - Express next function
 * @param errorMessage - Custom error message
 */
export function requireAuthentication(
  req: Request,
  res: Response,
  next: NextFunction,
  errorMessage: string = 'Authentication required'
): void {
  if (!isAuthenticated(req)) {
    return sendAuthError(res, errorMessage, 401);
  }

  next();
}

/**
 * Middleware factory for role-based access control (future feature)
 *
 * @param requiredRoles - Array of required roles (future implementation)
 * @returns Middleware function
 */
export function requireRoles(requiredRoles: string[]) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    // First ensure user is authenticated
    await authenticateToken(req, res, () => {
      // Future: Check if user has required roles
      // For MVP, just check authentication
      if (!req.user) {
        return sendAuthError(res, 'Insufficient permissions', 403);
      }

      // Placeholder for role checking
      console.warn(`Role checking not implemented. Required roles: ${requiredRoles.join(', ')}`);

      next();
    });
  };
}
