/**
 * Auth service unit tests
 */

import { AuthService } from '../../src/services/auth.service.js';
import { passwordService } from '../../src/services/password.service.js';
import { tokenService } from '../../src/services/token.service.js';
import { EmailValidator } from '../../src/utils/validation.js';

// Mock the database config and services
jest.mock('../../src/config/database.ts');
jest.mock('../../src/services/password.service.ts');
jest.mock('../../src/services/token.service.ts');

const mockPasswordService = passwordService as jest.Mocked<typeof passwordService>;
const mockTokenService = tokenService as jest.Mocked<typeof tokenService>;

describe('AuthService', () => {
  let authService: AuthService;
  let mockDatabaseConfig: any;

  const testUser = {
    id: '550e8400-e29b-41d4-a716-446655440000',
    email: 'test@example.com',
    password_hash: 'hashed-password',
    first_name: 'Test',
    last_name: 'User',
    created_at: new Date(),
    updated_at: new Date(),
  };

  beforeEach(() => {
    // Reset all mocks
    jest.clearAllMocks();

    // Mock database config
    mockDatabaseConfig = {
      query: jest.fn(),
      transaction: jest.fn(),
    };

    // Import and mock the database config
    const mockModule = require('../../src/config/database.js');
    mockModule.default = mockDatabaseConfig;

    // Create service instance
    authService = new AuthService();
  });

  describe('registerUser', () => {
    const validRegistrationData = {
      email: 'newuser@example.com',
      password: 'ValidPassword123!',
      first_name: 'New',
      last_name: 'User',
    };

    it('should register user successfully', async () => {
      // Mock dependencies
      mockPasswordService.hashPassword.mockResolvedValue('hashed-password');
      mockPasswordService.validatePassword.mockReturnValue({ valid: true, errors: [] });
      mockDatabaseConfig.query
        .mockResolvedValueOnce({ rows: [] }) // Email uniqueness check
        .mockResolvedValueOnce({ rows: [testUser] }); // User creation

      const result = await authService.registerUser(validRegistrationData);

      expect(result).toBeDefined();
      expect(result.email).toBe(validRegistrationData.email);
      expect(result.first_name).toBe(validRegistrationData.first_name);
      expect(mockPasswordService.hashPassword).toHaveBeenCalledWith(validRegistrationData.password);
      expect(mockDatabaseConfig.query).toHaveBeenCalledTimes(2);
    });

    it('should throw error for duplicate email', async () => {
      mockDatabaseConfig.query.mockResolvedValueOnce({ rows: [testUser] }); // Email exists

      await expect(authService.registerUser(validRegistrationData)).rejects.toThrow('Email already exists');
    });

    it('should throw error for invalid email', async () => {
      const invalidData = { ...validRegistrationData, email: 'invalid-email' };

      await expect(authService.registerUser(invalidData)).rejects.toThrow('Validation failed');
    });

    it('should throw error for weak password', async () => {
      mockPasswordService.validatePassword.mockReturnValue({
        valid: false,
        errors: ['Password too weak']
      });

      await expect(authService.registerUser(validRegistrationData)).rejects.toThrow('Validation failed');
    });
  });

  describe('authenticateUser', () => {
    const validLoginData = {
      email: 'test@example.com',
      password: 'ValidPassword123!',
    };

    it('should authenticate user successfully', async () => {
      // Mock dependencies
      mockPasswordService.comparePassword.mockResolvedValue(true);
      mockDatabaseConfig.query.mockResolvedValue({ rows: [testUser] });

      const result = await authService.authenticateUser(validLoginData);

      expect(result).toBeDefined();
      expect(result.email).toBe(testUser.email);
      expect(mockPasswordService.comparePassword).toHaveBeenCalledWith(
        validLoginData.password,
        testUser.password_hash
      );
    });

    it('should throw error for non-existent user', async () => {
      mockDatabaseConfig.query.mockResolvedValue({ rows: [] });

      await expect(authService.authenticateUser(validLoginData)).rejects.toThrow('Invalid email or password');
    });

    it('should throw error for incorrect password', async () => {
      mockPasswordService.comparePassword.mockResolvedValue(false);
      mockDatabaseConfig.query.mockResolvedValue({ rows: [testUser] });

      await expect(authService.authenticateUser(validLoginData)).rejects.toThrow('Invalid email or password');
    });

    it('should throw error for invalid email format', async () => {
      const invalidData = { ...validLoginData, email: 'invalid-email' };

      await expect(authService.authenticateUser(invalidData)).rejects.toThrow('Validation failed');
    });
  });

  describe('getCurrentUser', () => {
    it('should return user data for valid user ID', async () => {
      mockDatabaseConfig.query.mockResolvedValue({ rows: [testUser] });

      const result = await authService.getCurrentUser(testUser.id);

      expect(result).toBeDefined();
      expect(result.id).toBe(testUser.id);
      expect(result.email).toBe(testUser.email);
    });

    it('should throw error for non-existent user', async () => {
      mockDatabaseConfig.query.mockResolvedValue({ rows: [] });

      await expect(authService.getCurrentUser(testUser.id)).rejects.toThrow('User not found');
    });
  });

  describe('generateAuthToken', () => {
    it('should generate token for user', () => {
      const mockToken = 'mock-jwt-token';
      mockTokenService.generateToken.mockReturnValue(mockToken);

      const userResponse = {
        id: testUser.id,
        email: testUser.email,
        first_name: testUser.first_name,
        last_name: testUser.last_name,
        created_at: testUser.created_at,
        updated_at: testUser.updated_at,
      };

      const result = authService.generateAuthToken(userResponse);

      expect(result).toBe(mockToken);
      expect(mockTokenService.generateToken).toHaveBeenCalledWith(testUser.id, testUser.email);
    });
  });

  describe('validateAuthToken', () => {
    it('should validate token successfully', () => {
      const mockToken = 'valid-token';
      const mockUserId = testUser.id;

      mockTokenService.validateToken.mockReturnValue({
        valid: true,
        payload: { sub: mockUserId, email: testUser.email },
      });

      const result = authService.validateAuthToken(mockToken);

      expect(result).toBe(mockUserId);
    });

    it('should return null for invalid token', () => {
      mockTokenService.validateToken.mockReturnValue({
        valid: false,
        error: 'Invalid token',
      });

      const result = authService.validateAuthToken('invalid-token');

      expect(result).toBeNull();
    });
  });

  describe('userExists', () => {
    it('should return true for existing user', async () => {
      mockDatabaseConfig.query.mockResolvedValue({ rows: [{ count: 1 }] });

      const result = await authService.userExists(testUser.id);

      expect(result).toBe(true);
    });

    it('should return false for non-existent user', async () => {
      mockDatabaseConfig.query.mockResolvedValue({ rows: [{ count: 0 }] });

      const result = await authService.userExists(testUser.id);

      expect(result).toBe(false);
    });
  });

  describe('getUserCount', () => {
    it('should return user count', async () => {
      const expectedCount = 42;
      mockDatabaseConfig.query.mockResolvedValue({ rows: [{ count: expectedCount.toString() }] });

      const result = await authService.getUserCount();

      expect(result).toBe(expectedCount);
    });
  });

  describe('logoutUser', () => {
    it('should handle logout without token', async () => {
      await expect(authService.logoutUser()).resolves.toBeUndefined();
    });

    it('should handle logout with token', async () => {
      const mockToken = 'test-token';

      await expect(authService.logoutUser(mockToken)).resolves.toBeUndefined();
      expect(mockTokenService.blacklistToken).toHaveBeenCalledWith(mockToken, 'logout');
    });
  });
});
