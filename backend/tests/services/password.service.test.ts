/**
 * Password service unit tests
 */

import { passwordService } from '../../src/services/password.service.js';

describe('PasswordService', () => {
  const testPassword = 'TestPassword123!';
  const weakPassword = '123';
  const shortPassword = '12345';

  describe('hashPassword', () => {
    it('should hash a password successfully', async () => {
      const hashed = await passwordService.hashPassword(testPassword);

      expect(hashed).toBeDefined();
      expect(typeof hashed).toBe('string');
      expect(hashed.length).toBeGreaterThan(0);
      expect(hashed).not.toBe(testPassword);
    });

    it('should throw error for empty password', async () => {
      await expect(passwordService.hashPassword('')).rejects.toThrow('Password cannot be empty');
      await expect(passwordService.hashPassword('   ')).rejects.toThrow('Password cannot be empty');
    });

    it('should produce different hashes for same password', async () => {
      const hash1 = await passwordService.hashPassword(testPassword);
      const hash2 = await passwordService.hashPassword(testPassword);

      expect(hash1).not.toBe(hash2);
    });
  });

  describe('comparePassword', () => {
    let hashedPassword: string;

    beforeAll(async () => {
      hashedPassword = await passwordService.hashPassword(testPassword);
    });

    it('should return true for correct password', async () => {
      const result = await passwordService.comparePassword(testPassword, hashedPassword);
      expect(result).toBe(true);
    });

    it('should return false for incorrect password', async () => {
      const result = await passwordService.comparePassword('WrongPassword', hashedPassword);
      expect(result).toBe(false);
    });

    it('should return false for empty password', async () => {
      const result = await passwordService.comparePassword('', hashedPassword);
      expect(result).toBe(false);
    });

    it('should handle invalid hash gracefully', async () => {
      const result = await passwordService.comparePassword(testPassword, 'invalid-hash');
      expect(result).toBe(false);
    });
  });

  describe('validatePassword', () => {
    it('should validate strong password', () => {
      const result = passwordService.validatePassword(testPassword);
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should reject password that is too short', () => {
      const result = passwordService.validatePassword(shortPassword);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Password must be at least 8 characters long');
    });

    // Note: For MVP, password validation is intentionally simple (8+ characters only)
    // Advanced validation (common passwords, sequential chars, etc.) can be added in future sprints

    it('should accept passwords that meet minimum length (MVP requirements)', () => {
      const result = passwordService.validatePassword('password');
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should accept passwords with repeated characters (MVP requirements)', () => {
      const result = passwordService.validatePassword('11111111');
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should accept passwords with sequential characters (MVP requirements)', () => {
      const result = passwordService.validatePassword('12345678');
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });
  });

  describe('needsRehash', () => {
    it('should return false for valid current hash', async () => {
      const hashed = await passwordService.hashPassword(testPassword);
      const needsRehash = passwordService.needsRehash(hashed);
      expect(needsRehash).toBe(false);
    });

    it('should return true for invalid hash', () => {
      const needsRehash = passwordService.needsRehash('invalid-hash');
      expect(needsRehash).toBe(true);
    });
  });

  describe('getPasswordRequirements', () => {
    it('should return password requirements', () => {
      const requirements = passwordService.getPasswordRequirements();
      expect(requirements).toBeInstanceOf(Array);
      expect(requirements.length).toBeGreaterThan(0);
      expect(requirements[0]).toContain('characters long');
    });
  });

  describe('getSaltRounds and getRequirements', () => {
    it('should return salt rounds', () => {
      const saltRounds = passwordService.getSaltRounds();
      expect(typeof saltRounds).toBe('number');
      expect(saltRounds).toBeGreaterThan(0);
    });

    it('should return password requirements configuration', () => {
      const requirements = passwordService.getRequirements();
      expect(requirements).toHaveProperty('minLength');
      expect(requirements).toHaveProperty('requireUppercase');
      expect(requirements).toHaveProperty('requireLowercase');
      expect(requirements).toHaveProperty('requireNumbers');
      expect(requirements).toHaveProperty('requireSpecialChars');
    });
  });
});
