/**
 * Authentication service for ToDoLo
 *
 * Handles user registration, login, logout, and user management operations.
 * Integrates with password service, token service, and database operations.
 */

import databaseConfig from '../config/database.js';
import { passwordService } from './password.service.js';
import { tokenService } from './token.service.js';
import {
  User,
  UserResponse,
  CreateUserRequest,
  UserLoginRequest,
  userFromRow,
  userToResponse
} from '../types/user.types.js';
import {
  RegistrationValidator,
  LoginValidator,
  EmailValidator
} from '../utils/validation.js';

export class AuthService {
  /**
   * Register a new user account
   *
   * @param userData - User registration data
   * @returns Promise resolving to created user data
   * @throws Error if registration fails
   */
  async registerUser(userData: CreateUserRequest): Promise<UserResponse> {
    // Validate input data
    const validationErrors = RegistrationValidator.validateRegistration(
      userData.email,
      userData.password,
      userData.first_name,
      userData.last_name
    );

    if (validationErrors.length > 0) {
      const errorMessages = validationErrors.map(err => `${err.field}: ${err.message}`);
      throw new Error(`Validation failed: ${errorMessages.join(', ')}`);
    }

    // Sanitize email
    const sanitizedEmail = EmailValidator.sanitizeEmail(userData.email);

    // Check if email already exists
    await this.checkEmailUniqueness(sanitizedEmail);

    // Hash password
    const passwordHash = await passwordService.hashPassword(userData.password);

    // Create user in database
    const user = await this.createUserInDatabase({
      email: sanitizedEmail,
      password_hash: passwordHash,
      first_name: userData.first_name || null,
      last_name: userData.last_name || null,
    });

    return userToResponse(user);
  }

  /**
   * Authenticate user login
   *
   * @param loginData - User login credentials
   * @returns Promise resolving to authenticated user data
   * @throws Error if authentication fails
   */
  async authenticateUser(loginData: UserLoginRequest): Promise<UserResponse> {
    // Validate input data
    const validationErrors = LoginValidator.validateLogin(
      loginData.email,
      loginData.password
    );

    if (validationErrors.length > 0) {
      const errorMessages = validationErrors.map(err => `${err.field}: ${err.message}`);
      throw new Error(`Validation failed: ${errorMessages.join(', ')}`);
    }

    // Sanitize email
    const sanitizedEmail = EmailValidator.sanitizeEmail(loginData.email);

    // Find user by email
    const user = await this.findUserByEmail(sanitizedEmail);
    if (!user) {
      throw new Error('Invalid email or password');
    }

    // Verify password
    const isPasswordValid = await passwordService.comparePassword(
      loginData.password,
      user.password_hash
    );

    if (!isPasswordValid) {
      throw new Error('Invalid email or password');
    }

    return userToResponse(user);
  }

  /**
   * Get current authenticated user by ID
   *
   * @param userId - User ID (UUID)
   * @returns Promise resolving to user data
   * @throws Error if user not found
   */
  async getCurrentUser(userId: string): Promise<UserResponse> {
    const user = await this.findUserById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    return userToResponse(user);
  }

  /**
   * Handle user logout (placeholder for future token blacklisting)
   *
   * @param token - JWT token to blacklist (future feature)
   */
  async logoutUser(token?: string): Promise<void> {
    // For MVP, logout is handled client-side by clearing cookies
    // Future: Implement token blacklisting in Redis/database
    if (token) {
      // Placeholder for token blacklisting
      tokenService.blacklistToken(token, 'logout');
    }
  }

  /**
   * Check if email is already registered
   *
   * @param email - Email to check
   * @throws Error if email already exists
   */
  private async checkEmailUniqueness(email: string): Promise<void> {
    const query = 'SELECT id FROM users WHERE email = $1';
    const result = await databaseConfig.query(query, [email]);

    if (result.rows.length > 0) {
      throw new Error('Email already exists');
    }
  }

  /**
   * Find user by email address
   *
   * @param email - Email address
   * @returns Promise resolving to User or null if not found
   */
  private async findUserByEmail(email: string): Promise<User | null> {
    const query = 'SELECT * FROM users WHERE email = $1';
    const result = await databaseConfig.query(query, [email]);

    if (result.rows.length === 0) {
      return null;
    }

    return userFromRow(result.rows[0]);
  }

  /**
   * Find user by ID
   *
   * @param userId - User ID (UUID)
   * @returns Promise resolving to User or null if not found
   */
  private async findUserById(userId: string): Promise<User | null> {
    const query = 'SELECT * FROM users WHERE id = $1';
    const result = await databaseConfig.query(query, [userId]);

    if (result.rows.length === 0) {
      return null;
    }

    return userFromRow(result.rows[0]);
  }

  /**
   * Create user record in database
   *
   * @param userData - User data for database insertion
   * @returns Promise resolving to created User
   */
  private async createUserInDatabase(userData: {
    email: string;
    password_hash: string;
    first_name: string | null;
    last_name: string | null;
  }): Promise<User> {
    const query = `
      INSERT INTO users (email, password_hash, first_name, last_name)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `;

    const values = [
      userData.email,
      userData.password_hash,
      userData.first_name,
      userData.last_name,
    ];

    const result = await databaseConfig.query(query, values);

    if (result.rows.length === 0) {
      throw new Error('Failed to create user account');
    }

    return userFromRow(result.rows[0]);
  }

  /**
   * Generate authentication token for user
   *
   * @param user - User data
   * @returns JWT token string
   */
  generateAuthToken(user: UserResponse): string {
    return tokenService.generateToken(user.id, user.email);
  }

  /**
   * Validate authentication token
   *
   * @param token - JWT token string
   * @returns User ID if token is valid, null otherwise
   */
  validateAuthToken(token: string): string | null {
    const validation = tokenService.validateToken(token);

    if (!validation.valid || !validation.payload) {
      return null;
    }

    return validation.payload.sub;
  }

  /**
   * Check if user exists by ID
   *
   * @param userId - User ID (UUID)
   * @returns Promise resolving to true if user exists
   */
  async userExists(userId: string): Promise<boolean> {
    const query = 'SELECT 1 FROM users WHERE id = $1 LIMIT 1';
    const result = await databaseConfig.query(query, [userId]);

    return result.rows.length > 0;
  }

  /**
   * Get user count (for admin/statistics purposes)
   *
   * @returns Promise resolving to total user count
   */
  async getUserCount(): Promise<number> {
    const query = 'SELECT COUNT(*) as count FROM users';
    const result = await databaseConfig.query(query);

    return parseInt(result.rows[0].count, 10);
  }

  /**
   * Update user's last activity timestamp (future feature)
   *
   * @param userId - User ID
   */
  async updateLastActivity(userId: string): Promise<void> {
    // Future: Implement last activity tracking
    // For now, this is a placeholder
    console.warn('Last activity tracking not implemented in MVP');
  }
}

// Export singleton instance
export const authService = new AuthService();
