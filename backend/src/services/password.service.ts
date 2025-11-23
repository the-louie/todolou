/**
 * Password service for ToDoLo authentication
 *
 * Handles password hashing, validation, and comparison using bcrypt.
 * Implements secure password practices with appropriate cost factors.
 */

import bcrypt from 'bcrypt';
import {
  PasswordValidationResult,
  PasswordRequirements,
  DEFAULT_PASSWORD_REQUIREMENTS
} from '../types/auth.types.js';

/**
 * Password service class for secure password operations
 */
export class PasswordService {
  private readonly saltRounds: number;
  private readonly requirements: PasswordRequirements;

  /**
   * Initialize password service with configuration
   */
  constructor(
    saltRounds: number = 10,
    requirements: PasswordRequirements = DEFAULT_PASSWORD_REQUIREMENTS
  ) {
    this.saltRounds = saltRounds;
    this.requirements = requirements;
  }

  /**
   * Hash a plain text password using bcrypt
   *
   * @param plainPassword - The plain text password to hash
   * @returns Promise resolving to the hashed password
   * @throws Error if password is empty or hashing fails
   */
  async hashPassword(plainPassword: string): Promise<string> {
    if (!plainPassword || plainPassword.trim().length === 0) {
      throw new Error('Password cannot be empty');
    }

    try {
      const hashedPassword = await bcrypt.hash(plainPassword, this.saltRounds);
      return hashedPassword;
    } catch (error) {
      console.error('Password hashing failed:', error);
      throw new Error('Failed to hash password');
    }
  }

  /**
   * Compare a plain text password with a hashed password
   *
   * @param plainPassword - The plain text password to check
   * @param hashedPassword - The hashed password from the database
   * @returns Promise resolving to true if passwords match, false otherwise
   * @throws Error if comparison fails
   */
  async comparePassword(plainPassword: string, hashedPassword: string): Promise<boolean> {
    if (!plainPassword || !hashedPassword) {
      return false;
    }

    try {
      const isMatch = await bcrypt.compare(plainPassword, hashedPassword);
      return isMatch;
    } catch (error) {
      console.error('Password comparison failed:', error);
      throw new Error('Failed to verify password');
    }
  }

  /**
   * Validate password strength against requirements
   *
   * @param password - The password to validate
   * @returns PasswordValidationResult indicating if password meets requirements
   */
  validatePassword(password: string): PasswordValidationResult {
    const errors: string[] = [];

    // Check minimum length
    if (password.length < this.requirements.minLength) {
      errors.push(`Password must be at least ${this.requirements.minLength} characters long`);
    }

    // Check for uppercase requirement
    if (this.requirements.requireUppercase && !/[A-Z]/.test(password)) {
      errors.push('Password must contain at least one uppercase letter');
    }

    // Check for lowercase requirement
    if (this.requirements.requireLowercase && !/[a-z]/.test(password)) {
      errors.push('Password must contain at least one lowercase letter');
    }

    // Check for numbers requirement
    if (this.requirements.requireNumbers && !/\d/.test(password)) {
      errors.push('Password must contain at least one number');
    }

    // Check for special characters requirement
    if (this.requirements.requireSpecialChars && !/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
      errors.push('Password must contain at least one special character');
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  /**
   * Generate a secure random password reset token
   *
   * @param length - Length of the token (default: 32)
   * @returns Random token string
   */
  generatePasswordResetToken(length: number = 32): string {
    // Use crypto.getRandomValues for secure random generation
    const array = new Uint8Array(length);
    crypto.getRandomValues(array);

    // Convert to base64url format (URL-safe)
    return Buffer.from(array).toString('base64url');
  }

  /**
   * Check if a password needs rehashing (e.g., if salt rounds changed)
   *
   * @param hashedPassword - The hashed password to check
   * @returns True if password should be rehashed
   */
  needsRehash(hashedPassword: string): boolean {
    try {
      // bcrypt.getRounds() throws if the hash is invalid
      const currentRounds = bcrypt.getRounds(hashedPassword);
      return currentRounds !== this.saltRounds;
    } catch {
      // If we can't determine rounds, assume it needs rehashing
      return true;
    }
  }

  /**
   * Get password requirements for display to users
   *
   * @returns Human-readable password requirements
   */
  getPasswordRequirements(): string[] {
    const requirements: string[] = [];

    requirements.push(`At least ${this.requirements.minLength} characters long`);

    if (this.requirements.requireUppercase) {
      requirements.push('At least one uppercase letter (A-Z)');
    }

    if (this.requirements.requireLowercase) {
      requirements.push('At least one lowercase letter (a-z)');
    }

    if (this.requirements.requireNumbers) {
      requirements.push('At least one number (0-9)');
    }

    if (this.requirements.requireSpecialChars) {
      requirements.push('At least one special character (!@#$%^&* etc.)');
    }

    return requirements;
  }

  /**
   * Get current salt rounds configuration
   */
  getSaltRounds(): number {
    return this.saltRounds;
  }

  /**
   * Get current password requirements configuration
   */
  getRequirements(): PasswordRequirements {
    return { ...this.requirements };
  }
}

// Export singleton instance with default configuration
export const passwordService = new PasswordService();
