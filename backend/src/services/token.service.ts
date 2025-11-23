/**
 * JWT Token service for ToDoLo authentication
 *
 * Handles JWT token generation, validation, and management.
 * Uses HS256 algorithm with configurable expiration and issuer.
 */

import jwt from 'jsonwebtoken';
import {
  JWTPayload,
  TokenValidationResult,
  JWTConfig,
  DEFAULT_JWT_CONFIG,
  AuthCookieConfig
} from '../types/auth.types.js';

/**
 * JWT Token service for authentication
 */
export class TokenService {
  private readonly config: JWTConfig;

  /**
   * Initialize token service with JWT configuration
   */
  constructor(config?: Partial<JWTConfig>) {
    // Validate that JWT_SECRET is available
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new Error('JWT_SECRET environment variable is required');
    }

    if (secret.length < 32) {
      console.warn('⚠️  Warning: JWT_SECRET should be at least 32 characters long for security');
    }

    this.config = {
      ...DEFAULT_JWT_CONFIG,
      ...config,
      secret,
    };
  }

  /**
   * Generate a JWT token for a user
   *
   * @param userId - User ID (UUID)
   * @param email - User email
   * @returns JWT token string
   * @throws Error if token generation fails
   */
  generateToken(userId: string, email: string): string {
    try {
      const payload: JWTPayload = {
        sub: userId, // Subject (user ID)
        email: email,
        iss: this.config.issuer,
        iat: Math.floor(Date.now() / 1000), // Issued at
      };

      const token = jwt.sign(payload, this.config.secret, {
        expiresIn: this.config.expiresIn,
      } as jwt.SignOptions);

      return token;
    } catch (error) {
      console.error('Token generation failed:', error);
      throw new Error('Failed to generate authentication token');
    }
  }

  /**
   * Validate and decode a JWT token
   *
   * @param token - JWT token string
   * @returns TokenValidationResult with validation status and payload
   */
  validateToken(token: string): TokenValidationResult {
    try {
      const decoded = jwt.verify(token, this.config.secret, {
        algorithms: [this.config.algorithm],
        issuer: this.config.issuer,
      }) as JWTPayload;

      // Additional validation
      if (!decoded.sub || !decoded.email) {
        return {
          valid: false,
          error: 'Token missing required claims',
        };
      }

      return {
        valid: true,
        payload: decoded,
      };
    } catch (error) {
      let errorMessage = 'Invalid token';

      if (error instanceof jwt.TokenExpiredError) {
        errorMessage = 'Token has expired';
      } else if (error instanceof jwt.JsonWebTokenError) {
        errorMessage = 'Invalid token format';
      } else if (error instanceof jwt.NotBeforeError) {
        errorMessage = 'Token not yet valid';
      }

      return {
        valid: false,
        error: errorMessage,
      };
    }
  }

  /**
   * Decode a JWT token without verification (for debugging only)
   *
   * @param token - JWT token string
   * @returns Decoded payload or null if invalid
   */
  decodeTokenUnsafe(token: string): JWTPayload | null {
    try {
      const decoded = jwt.decode(token) as JWTPayload;
      return decoded;
    } catch {
      return null;
    }
  }

  /**
   * Generate HTTP-only cookie configuration for auth token
   *
   * @param token - JWT token
   * @param maxAge - Cookie max age in seconds (default: 24 hours)
   * @returns Cookie configuration object
   */
  generateAuthCookie(token: string, maxAge: number = 24 * 60 * 60): AuthCookieConfig {
    const isProduction = process.env.NODE_ENV === 'production';

    return {
      name: 'authToken',
      value: token,
      httpOnly: true,
      secure: isProduction, // HTTPS only in production
      sameSite: 'strict', // Prevent CSRF
      path: '/',
      maxAge, // 24 hours default
    };
  }

  /**
   * Generate clear cookie configuration for logout
   *
   * @returns Cookie configuration to clear auth token
   */
  generateClearAuthCookie(): AuthCookieConfig {
    return {
      name: 'authToken',
      value: '',
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
      maxAge: 0, // Expire immediately
    };
  }

  /**
   * Extract token from Authorization header
   *
   * @param authHeader - Authorization header value
   * @returns Token string or null if not found/invalid format
   */
  extractTokenFromHeader(authHeader: string | undefined): string | null {
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return null;
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix
    return token.trim() || null;
  }

  /**
   * Extract token from cookies
   *
   * @param cookies - Request cookies object
   * @returns Token string or null if not found
   */
  extractTokenFromCookies(cookies: any): string | null {
    return cookies?.authToken || null;
  }

  /**
   * Check if token is expired (without full verification)
   *
   * @param token - JWT token string
   * @returns True if token is expired, false otherwise
   */
  isTokenExpired(token: string): boolean {
    try {
      const decoded = this.decodeTokenUnsafe(token);
      if (!decoded?.exp) {
        return true; // No expiration claim
      }

      const currentTime = Math.floor(Date.now() / 1000);
      return decoded.exp < currentTime;
    } catch {
      return true; // Invalid token format
    }
  }

  /**
   * Get token expiration time
   *
   * @param token - JWT token string
   * @returns Expiration timestamp or null if invalid
   */
  getTokenExpiration(token: string): number | null {
    try {
      const decoded = this.decodeTokenUnsafe(token);
      return decoded?.exp || null;
    } catch {
      return null;
    }
  }

  /**
   * Get remaining time before token expires
   *
   * @param token - JWT token string
   * @returns Seconds remaining or null if invalid/expired
   */
  getTokenTimeRemaining(token: string): number | null {
    const expiration = this.getTokenExpiration(token);
    if (!expiration) {
      return null;
    }

    const currentTime = Math.floor(Date.now() / 1000);
    const remaining = expiration - currentTime;

    return remaining > 0 ? remaining : null;
  }

  /**
   * Get current JWT configuration
   */
  getConfig(): JWTConfig {
    return { ...this.config };
  }

  /**
   * Get default token expiration in seconds
   */
  getDefaultExpirationSeconds(): number {
    // Parse expiresIn string (e.g., "24h" -> 86400 seconds)
    const expiresIn = this.config.expiresIn;

    if (expiresIn.endsWith('h')) {
      return parseInt(expiresIn.slice(0, -1)) * 60 * 60;
    } else if (expiresIn.endsWith('m')) {
      return parseInt(expiresIn.slice(0, -1)) * 60;
    } else if (expiresIn.endsWith('s')) {
      return parseInt(expiresIn.slice(0, -1));
    } else {
      // Assume seconds if no unit
      return parseInt(expiresIn);
    }
  }

  /**
   * Refresh token logic (placeholder for future implementation)
   *
   * @param oldToken - Current valid token
   * @returns New token or null if refresh not allowed
   */
  refreshToken(oldToken: string): string | null {
    // For MVP, we don't implement token refresh
    // This could be added later with refresh token storage
    console.warn('Token refresh not implemented in MVP');
    return null;
  }

  /**
   * Placeholder for token blacklisting (future feature)
   *
   * @param token - Token to blacklist
   * @param reason - Reason for blacklisting
   */
  blacklistToken(token: string, reason: string = 'logout'): void {
    // For MVP, tokens are stateless and can't be revoked
    // This could be implemented with Redis/database storage later
    console.warn(`Token blacklisting not implemented in MVP. Reason: ${reason}`);
  }
}

// Export singleton instance
export const tokenService = new TokenService();
