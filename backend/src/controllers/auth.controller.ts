/**
 * Authentication controller for ToDoLo
 *
 * Handles HTTP requests and responses for authentication endpoints.
 * Delegates business logic to the auth service layer.
 */

import { Request, Response } from 'express';
import { authService } from '../services/auth.service.js';
import { tokenService } from '../services/token.service.js';
import {
  RegisterRequest,
  LoginRequest,
  AuthResponse,
  SuccessResponse,
  ErrorResponse,
  ValidationErrorResponse
} from '../types/auth.types.js';

/**
 * Handle user registration
 *
 * POST /auth/register
 */
export async function registerUser(req: Request, res: Response): Promise<void> {
  try {
    const userData: RegisterRequest = req.body;

    // Validate required fields
    if (!userData.email || !userData.password) {
      return sendValidationError(res, [
        { field: 'email', message: 'Email is required' },
        { field: 'password', message: 'Password is required' },
      ]);
    }

    // Register user through service
    const user = await authService.registerUser(userData);

    // Generate authentication token
    const token = authService.generateAuthToken(user);

    // Set HTTP-only cookie
    const cookieConfig = tokenService.generateAuthCookie(token);
    res.cookie(cookieConfig.name, cookieConfig.value, {
      httpOnly: cookieConfig.httpOnly,
      secure: cookieConfig.secure,
      sameSite: cookieConfig.sameSite,
      path: cookieConfig.path,
      maxAge: cookieConfig.maxAge,
    });

    // Send success response
    const response: AuthResponse = {
      message: 'User registered successfully',
      data: user,
      timestamp: new Date().toISOString(),
    };

    res.status(201).json(response);
  } catch (error) {
    handleAuthError(error, res);
  }
}

/**
 * Handle user login
 *
 * POST /auth/login
 */
export async function loginUser(req: Request, res: Response): Promise<void> {
  try {
    const loginData: LoginRequest = req.body;

    // Validate required fields
    if (!loginData.email || !loginData.password) {
      return sendValidationError(res, [
        { field: 'email', message: 'Email is required' },
        { field: 'password', message: 'Password is required' },
      ]);
    }

    // Authenticate user through service
    const user = await authService.authenticateUser(loginData);

    // Generate authentication token
    const token = authService.generateAuthToken(user);

    // Set HTTP-only cookie
    const cookieConfig = tokenService.generateAuthCookie(token);
    res.cookie(cookieConfig.name, cookieConfig.value, {
      httpOnly: cookieConfig.httpOnly,
      secure: cookieConfig.secure,
      sameSite: cookieConfig.sameSite,
      path: cookieConfig.path,
      maxAge: cookieConfig.maxAge,
    });

    // Send success response
    const response: AuthResponse = {
      message: 'Login successful',
      data: user,
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(response);
  } catch (error) {
    handleAuthError(error, res);
  }
}

/**
 * Handle user logout
 *
 * POST /auth/logout
 */
export async function logoutUser(req: Request, res: Response): Promise<void> {
  try {
    // Get token from request (if available)
    const token = req.token;

    // Handle logout through service
    await authService.logoutUser(token);

    // Clear authentication cookie
    const clearCookieConfig = tokenService.generateClearAuthCookie();
    res.cookie(clearCookieConfig.name, clearCookieConfig.value, {
      httpOnly: clearCookieConfig.httpOnly,
      secure: clearCookieConfig.secure,
      sameSite: clearCookieConfig.sameSite,
      path: clearCookieConfig.path,
      maxAge: clearCookieConfig.maxAge,
    });

    // Send success response
    const response: SuccessResponse = {
      message: 'Logout successful',
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(response);
  } catch (error) {
    handleAuthError(error, res);
  }
}

/**
 * Get current authenticated user information
 *
 * GET /auth/me
 */
export async function getCurrentUser(req: Request, res: Response): Promise<void> {
  try {
    // User data should be attached by auth middleware
    if (!req.user) {
      return sendError(res, 'User not authenticated', 401);
    }

    // Get fresh user data from service (in case it was updated)
    const user = await authService.getCurrentUser(req.user.id);

    const response: AuthResponse = {
      message: 'Current user retrieved successfully',
      data: user,
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(response);
  } catch (error) {
    handleAuthError(error, res);
  }
}

/**
 * Handle authentication errors consistently
 */
function handleAuthError(error: unknown, res: Response): void {
  console.error('Authentication controller error:', error);

  if (error instanceof Error) {
    const message = error.message;

    // Handle specific error types
    if (message.includes('Validation failed')) {
      return sendError(res, 'Invalid input data', 400);
    }

    if (message.includes('Email already exists')) {
      return sendError(res, 'Email already exists', 409);
    }

    if (message.includes('Invalid email or password')) {
      // Generic message to prevent user enumeration
      return sendError(res, 'Invalid email or password', 401);
    }

    if (message.includes('User not found')) {
      return sendError(res, 'User not found', 404);
    }

    // Generic server error for other cases
    return sendError(res, 'Authentication failed', 500);
  }

  // Unknown error type
  return sendError(res, 'Internal server error', 500);
}

/**
 * Send validation error response
 */
function sendValidationError(res: Response, errors: Array<{ field: string; message: string }>): void {
  const errorResponse: ValidationErrorResponse = {
    error: 'ValidationError',
    message: 'Input validation failed',
    timestamp: new Date().toISOString(),
    errors,
  };

  res.status(400).json(errorResponse);
}

/**
 * Send generic error response
 */
function sendError(res: Response, message: string, statusCode: number = 500): void {
  const errorResponse: ErrorResponse = {
    error: getErrorType(statusCode),
    message,
    timestamp: new Date().toISOString(),
  };

  res.status(statusCode).json(errorResponse);
}

/**
 * Get error type based on HTTP status code
 */
function getErrorType(statusCode: number): string {
  switch (statusCode) {
    case 400:
      return 'BadRequest';
    case 401:
      return 'Unauthorized';
    case 403:
      return 'Forbidden';
    case 404:
      return 'NotFound';
    case 409:
      return 'Conflict';
    case 429:
      return 'RateLimitExceeded';
    case 500:
    default:
      return 'InternalServerError';
  }
}

/**
 * Middleware helper to ensure authenticated user
 *
 * This is a convenience function that can be used in routes
 * to ensure the request has an authenticated user attached.
 */
export function requireAuth(req: Request, res: Response, next: Function): void {
  if (!req.user) {
    return sendError(res, 'Authentication required', 401);
  }
  next();
}
