/**
 * Authentication-related type definitions for ToDoLo
 *
 * These types define the structure of authentication requests, responses,
 * JWT tokens, and error handling throughout the auth system.
 */

import { UserResponse } from './user.types.js';

/**
 * JWT payload structure
 */
export interface JWTPayload {
  /** User ID (UUID) */
  sub: string;

  /** User email */
  email: string;

  /** Token issuer */
  iss?: string;

  /** Issued at timestamp */
  iat?: number;

  /** Expiration timestamp */
  exp?: number;
}

/**
 * User registration request body
 */
export interface RegisterRequest {
  /** Valid email address, must be unique */
  email: string;

  /** Password (minimum 8 characters with complexity requirements) */
  password: string;

  /** Optional first name */
  first_name?: string;

  /** Optional last name */
  last_name?: string;
}

/**
 * User login request body
 */
export interface LoginRequest {
  /** User email */
  email: string;

  /** User password */
  password: string;
}

/**
 * Authentication success response
 */
export interface AuthResponse {
  /** Success message */
  message: string;

  /** User data */
  data: UserResponse;

  /** Response timestamp */
  timestamp: string;
}

/**
 * Generic success response for any data type
 */
export interface GenericResponse<T = any> {
  /** Success message */
  message: string;

  /** Response data */
  data: T;

  /** Response timestamp */
  timestamp: string;
}

/**
 * Generic success response
 */
export interface SuccessResponse {
  /** Success message */
  message: string;

  /** Response timestamp */
  timestamp: string;
}

/**
 * Error response structure
 */
export interface ErrorResponse {
  /** Error type/category */
  error: string;

  /** Human-readable error message */
  message: string;

  /** Response timestamp */
  timestamp: string;

  /** Additional error details (only in development) */
  details?: any;
}

/**
 * Rate limit error response (429)
 */
export interface RateLimitErrorResponse extends ErrorResponse {
  /** Retry after seconds */
  retryAfter?: number;
}

/**
 * Validation error details
 */
export interface ValidationError {
  /** Field name that failed validation */
  field: string;

  /** Validation error message */
  message: string;
}

/**
 * Validation error response (400)
 */
export interface ValidationErrorResponse extends ErrorResponse {
  /** Array of validation errors */
  errors: ValidationError[];
}

/**
 * JWT token validation result
 */
export interface TokenValidationResult {
  /** Whether token is valid */
  valid: boolean;

  /** Decoded payload if valid */
  payload?: JWTPayload;

  /** Error message if invalid */
  error?: string;
}

/**
 * Password validation result
 */
export interface PasswordValidationResult {
  /** Whether password meets requirements */
  valid: boolean;

  /** Validation error messages */
  errors: string[];
}

/**
 * Email validation result
 */
export interface EmailValidationResult {
  /** Whether email format is valid */
  valid: boolean;

  /** Validation error message */
  error?: string;
}

/**
 * Cookie configuration for auth tokens
 */
export interface AuthCookieConfig {
  /** Cookie name */
  name: string;

  /** JWT token value */
  value: string;

  /** HTTP-only flag */
  httpOnly: boolean;

  /** Secure flag (HTTPS only in production) */
  secure: boolean;

  /** SameSite policy */
  sameSite: 'strict' | 'lax' | 'none';

  /** Cookie path */
  path: string;

  /** Max age in seconds */
  maxAge: number;
}

/**
 * Extended Express Request interface with user data
 */
declare global {
  namespace Express {
    interface Request {
      /** Authenticated user data (attached by auth middleware) */
      user?: UserResponse;
    }
  }
}

/**
 * Rate limit configuration
 */
export interface RateLimitConfig {
  /** Maximum attempts allowed */
  maxAttempts: number;

  /** Time window in milliseconds */
  windowMs: number;

  /** Whether to skip successful requests */
  skipSuccessfulRequests?: boolean;

  /** Whether to skip failed requests */
  skipFailedRequests?: boolean;
}

/**
 * Auth endpoint rate limit configurations
 */
export const AUTH_RATE_LIMITS = {
  register: {
    maxAttempts: 5,
    windowMs: 15 * 60 * 1000, // 15 minutes
    skipSuccessfulRequests: false,
    skipFailedRequests: false,
  } as RateLimitConfig,

  login: {
    maxAttempts: 10,
    windowMs: 15 * 60 * 1000, // 15 minutes
    skipSuccessfulRequests: false,
    skipFailedRequests: false,
  } as RateLimitConfig,
} as const;

/**
 * JWT configuration
 */
export interface JWTConfig {
  /** Secret key for signing */
  secret: string;

  /** Token expiration time */
  expiresIn: string;

  /** Token issuer */
  issuer: string;

  /** Algorithm to use */
  algorithm: 'HS256';
}

/**
 * Default JWT configuration values
 */
export const DEFAULT_JWT_CONFIG: Omit<JWTConfig, 'secret'> = {
  expiresIn: '24h',
  issuer: 'todolou-backend',
  algorithm: 'HS256',
};

/**
 * Password requirements
 */
export interface PasswordRequirements {
  /** Minimum length */
  minLength: number;

  /** Require uppercase letters */
  requireUppercase: boolean;

  /** Require lowercase letters */
  requireLowercase: boolean;

  /** Require numbers */
  requireNumbers: boolean;

  /** Require special characters */
  requireSpecialChars: boolean;
}

/**
 * Default password requirements
 */
export const DEFAULT_PASSWORD_REQUIREMENTS: PasswordRequirements = {
  minLength: 8,
  requireUppercase: false, // For MVP, keep simple
  requireLowercase: false, // For MVP, keep simple
  requireNumbers: false,   // For MVP, keep simple
  requireSpecialChars: false, // For MVP, keep simple
};
