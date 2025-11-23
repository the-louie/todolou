/**
 * Token service unit tests
 */

import { TokenService } from '../../src/services/token.service.js';
import { JWTPayload } from '../../src/types/auth.types.js';

// Mock environment variables
const mockJwtSecret = 'test-jwt-secret-at-least-32-characters-long-for-security';
const testUserId = '550e8400-e29b-41d4-a716-446655440000';
const testEmail = 'test@example.com';

describe('TokenService', () => {
  let tokenService: TokenService;

  beforeEach(() => {
    // Create a new instance for each test to avoid state pollution
    tokenService = new TokenService({
      secret: mockJwtSecret,
      expiresIn: '1h', // Short expiration for testing
    });
  });

  describe('generateToken', () => {
    it('should generate a valid JWT token', () => {
      const token = tokenService.generateToken(testUserId, testEmail);

      expect(token).toBeDefined();
      expect(typeof token).toBe('string');
      expect(token.split('.')).toHaveLength(3); // JWT has 3 parts
    });

    it('should generate different tokens for different users', () => {
      const token1 = tokenService.generateToken(testUserId, testEmail);
      const token2 = tokenService.generateToken('different-user-id', 'other@example.com');

      expect(token1).not.toBe(token2);
    });
  });

  describe('validateToken', () => {
    it('should validate a correctly generated token', () => {
      const token = tokenService.generateToken(testUserId, testEmail);
      const result = tokenService.validateToken(token);

      expect(result.valid).toBe(true);
      expect(result.payload).toBeDefined();
      expect(result.payload?.sub).toBe(testUserId);
      expect(result.payload?.email).toBe(testEmail);
    });

    it('should reject invalid token', () => {
      const result = tokenService.validateToken('invalid-token');

      expect(result.valid).toBe(false);
      expect(result.error).toBeDefined();
    });

    it('should reject tampered token', () => {
      const token = tokenService.generateToken(testUserId, testEmail);
      const tamperedToken = token + 'tampered';

      const result = tokenService.validateToken(tamperedToken);

      expect(result.valid).toBe(false);
      expect(result.error).toBe('Invalid token format');
    });
  });

  describe('token expiration', () => {
    it('should handle expired tokens', (done) => {
      // Create token service with very short expiration
      const shortLivedService = new TokenService({
        secret: mockJwtSecret,
        expiresIn: '1ms', // Expire immediately
      });

      const token = shortLivedService.generateToken(testUserId, testEmail);

      // Wait a bit for token to expire
      setTimeout(() => {
        const result = shortLivedService.validateToken(token);
        expect(result.valid).toBe(false);
        expect(result.error).toBe('Token has expired');
        done();
      }, 10);
    });

    it('should identify expired tokens', async () => {
      const shortLivedService = new TokenService({
        secret: mockJwtSecret,
        expiresIn: '1ms',
      });

      const token = shortLivedService.generateToken(testUserId, testEmail);

      // Wait for token to expire
      await new Promise(resolve => setTimeout(resolve, 5));

      expect(shortLivedService.isTokenExpired(token)).toBe(true);
    });
  });

  describe('decodeTokenUnsafe', () => {
    it('should decode token without verification', () => {
      const token = tokenService.generateToken(testUserId, testEmail);
      const decoded = tokenService.decodeTokenUnsafe(token);

      expect(decoded).toBeDefined();
      expect(decoded?.sub).toBe(testUserId);
      expect(decoded?.email).toBe(testEmail);
    });

    it('should return null for invalid token', () => {
      const decoded = tokenService.decodeTokenUnsafe('invalid-token');
      expect(decoded).toBeNull();
    });
  });

  describe('generateAuthCookie', () => {
    it('should generate cookie configuration', () => {
      const token = tokenService.generateToken(testUserId, testEmail);
      const cookieConfig = tokenService.generateAuthCookie(token);

      expect(cookieConfig).toHaveProperty('name', 'authToken');
      expect(cookieConfig.value).toBe(token);
      expect(cookieConfig.httpOnly).toBe(true);
      expect(cookieConfig.secure).toBe(false); // Development mode
      expect(cookieConfig.sameSite).toBe('strict');
      expect(cookieConfig.path).toBe('/');
      expect(cookieConfig.maxAge).toBe(24 * 60 * 60); // 24 hours
    });

    it('should generate secure cookie in production', () => {
      // Temporarily set NODE_ENV to production
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'production';

      try {
        const token = tokenService.generateToken(testUserId, testEmail);
        const cookieConfig = tokenService.generateAuthCookie(token);

        expect(cookieConfig.secure).toBe(true);
      } finally {
        process.env.NODE_ENV = originalEnv;
      }
    });
  });

  describe('generateClearAuthCookie', () => {
    it('should generate clear cookie configuration', () => {
      const cookieConfig = tokenService.generateClearAuthCookie();

      expect(cookieConfig.name).toBe('authToken');
      expect(cookieConfig.value).toBe('');
      expect(cookieConfig.httpOnly).toBe(true);
      expect(cookieConfig.path).toBe('/');
      expect(cookieConfig.maxAge).toBe(0);
    });
  });

  describe('extractTokenFromHeader', () => {
    it('should extract token from Authorization header', () => {
      const token = 'test-token-123';
      const authHeader = `Bearer ${token}`;

      const extracted = tokenService.extractTokenFromHeader(authHeader);
      expect(extracted).toBe(token);
    });

    it('should return null for invalid header format', () => {
      expect(tokenService.extractTokenFromHeader('')).toBeNull();
      expect(tokenService.extractTokenFromHeader('Basic auth')).toBeNull();
      expect(tokenService.extractTokenFromHeader('Bearer')).toBeNull();
      expect(tokenService.extractTokenFromHeader('Bearer ')).toBeNull();
    });

    it('should trim extracted token', () => {
      const token = 'test-token-123';
      const authHeader = `Bearer ${token} `;

      const extracted = tokenService.extractTokenFromHeader(authHeader);
      expect(extracted).toBe(token);
    });
  });

  describe('extractTokenFromCookies', () => {
    it('should extract token from cookies', () => {
      const token = 'test-token-123';
      const cookies = { authToken: token };

      const extracted = tokenService.extractTokenFromCookies(cookies);
      expect(extracted).toBe(token);
    });

    it('should return null when cookie not present', () => {
      const extracted = tokenService.extractTokenFromCookies({});
      expect(extracted).toBeNull();
    });
  });

  describe('getTokenExpiration', () => {
    it('should get token expiration time', () => {
      const token = tokenService.generateToken(testUserId, testEmail);
      const expiration = tokenService.getTokenExpiration(token);

      expect(expiration).toBeDefined();
      expect(typeof expiration).toBe('number');
      expect(expiration).toBeGreaterThan(Date.now() / 1000);
    });

    it('should return null for invalid token', () => {
      const expiration = tokenService.getTokenExpiration('invalid-token');
      expect(expiration).toBeNull();
    });
  });

  describe('getTokenTimeRemaining', () => {
    it('should get remaining time for valid token', () => {
      const token = tokenService.generateToken(testUserId, testEmail);
      const remaining = tokenService.getTokenTimeRemaining(token);

      expect(remaining).toBeDefined();
      expect(typeof remaining).toBe('number');
      expect(remaining).toBeGreaterThan(0);
    });

    it('should return null for expired token', (done) => {
      const shortLivedService = new TokenService({
        secret: mockJwtSecret,
        expiresIn: '1ms',
      });

      const token = shortLivedService.generateToken(testUserId, testEmail);

      setTimeout(() => {
        const remaining = shortLivedService.getTokenTimeRemaining(token);
        expect(remaining).toBeNull();
        done();
      }, 10);
    });
  });

  describe('getDefaultExpirationSeconds', () => {
    it('should return correct expiration in seconds', () => {
      const expirationSeconds = tokenService.getDefaultExpirationSeconds();
      expect(typeof expirationSeconds).toBe('number');
      expect(expirationSeconds).toBe(1 * 60 * 60); // 1 hour in seconds (configured in beforeEach)
    });
  });
});
