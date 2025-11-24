/**
 * Input validation utilities for ToDoLo
 *
 * Provides reusable validation functions for email, password, and other
 * user inputs with consistent error handling and sanitization.
 */

import {
  EmailValidationResult,
  PasswordValidationResult,
  ValidationError
} from '../types/auth.types.js';

/**
 * Email validation utilities
 */
export class EmailValidator {
  /**
   * RFC 5322 compliant email regex (simplified but robust)
   */
  private static readonly EMAIL_REGEX = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;

  /**
   * Validate email format
   *
   * @param email - Email string to validate
   * @returns EmailValidationResult
   */
  static validateEmail(email: string): EmailValidationResult {
    if (!email || typeof email !== 'string') {
      return {
        valid: false,
        error: 'Email is required',
      };
    }

    const trimmedEmail = email.trim();

    if (trimmedEmail.length === 0) {
      return {
        valid: false,
        error: 'Email cannot be empty',
      };
    }

    if (trimmedEmail.length > 255) {
      return {
        valid: false,
        error: 'Email must be less than 255 characters',
      };
    }

    if (!this.EMAIL_REGEX.test(trimmedEmail)) {
      return {
        valid: false,
        error: 'Invalid email format',
      };
    }

    return { valid: true };
  }

  /**
   * Sanitize email address
   *
   * @param email - Email to sanitize
   * @returns Sanitized email (trimmed, lowercased)
   */
  static sanitizeEmail(email: string): string {
    return email.trim().toLowerCase();
  }

  /**
   * Check if email contains suspicious patterns
   *
   * @param email - Email to check
   * @returns True if email looks suspicious
   */
  static isSuspiciousEmail(email: string): boolean {
    // Check for common disposable email domains
    const disposableDomains = [
      '10minutemail.com',
      'guerrillamail.com',
      'mailinator.com',
      'temp-mail.org',
      'throwaway.email',
    ];

    const parts = email.toLowerCase().split('@');
    const domain = parts[1];
    return domain ? disposableDomains.includes(domain) : false;
  }
}

/**
 * Password validation utilities
 */
export class PasswordValidator {
  /**
   * Validate password strength
   *
   * @param password - Password to validate
   * @param minLength - Minimum length requirement
   * @returns PasswordValidationResult
   */
  static validatePasswordStrength(
    password: string,
    minLength: number = 8
  ): PasswordValidationResult {
    const errors: string[] = [];

    if (!password || typeof password !== 'string') {
      errors.push('Password is required');
      return { valid: false, errors };
    }

    if (password.length < minLength) {
      errors.push(`Password must be at least ${minLength} characters long`);
    }

    // Check for common weak passwords (expand as needed)
    const commonWeakPasswords = [
      'password',
      '12345678',
      'qwerty123',
      'admin123',
      'letmein123',
    ];

    if (commonWeakPasswords.includes(password.toLowerCase())) {
      errors.push('Password is too common');
    }

    // Check for repeated characters
    if (/(.)\1{3,}/.test(password)) {
      errors.push('Password contains too many repeated characters');
    }

    // Check for sequential characters
    if (/(?:012|123|234|345|456|567|678|789|abc|bcd|cde|def|efg|fgh|ghi|hij|ijk|jkl|klm|lmn|mno|nop|opq|pqr|qrs|rst|stu|tuv|uvw|vwx|wxy|xyz)/i.test(password)) {
      errors.push('Password contains sequential characters');
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  /**
   * Check if password contains required character types
   *
   * @param password - Password to check
   * @param options - Requirements configuration
   * @returns PasswordValidationResult
   */
  static validatePasswordComplexity(
    password: string,
    options: {
      requireUppercase?: boolean;
      requireLowercase?: boolean;
      requireNumbers?: boolean;
      requireSpecialChars?: boolean;
    } = {}
  ): PasswordValidationResult {
    const errors: string[] = [];

    if (options.requireUppercase && !/[A-Z]/.test(password)) {
      errors.push('Password must contain at least one uppercase letter');
    }

    if (options.requireLowercase && !/[a-z]/.test(password)) {
      errors.push('Password must contain at least one lowercase letter');
    }

    if (options.requireNumbers && !/\d/.test(password)) {
      errors.push('Password must contain at least one number');
    }

    if (options.requireSpecialChars && !/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
      errors.push('Password must contain at least one special character');
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }
}

/**
 * General input validation utilities
 */
export class InputValidator {
  /**
   * Validate string length
   *
   * @param value - String to validate
   * @param fieldName - Field name for error messages
   * @param minLength - Minimum length
   * @param maxLength - Maximum length
   * @returns ValidationError array
   */
  static validateStringLength(
    value: string,
    fieldName: string,
    minLength: number = 0,
    maxLength: number = Infinity
  ): ValidationError[] {
    const errors: ValidationError[] = [];

    if (typeof value !== 'string') {
      errors.push({
        field: fieldName,
        message: `${fieldName} must be a string`,
      });
      return errors;
    }

    if (value.length < minLength) {
      errors.push({
        field: fieldName,
        message: `${fieldName} must be at least ${minLength} characters long`,
      });
    }

    if (value.length > maxLength) {
      errors.push({
        field: fieldName,
        message: `${fieldName} must be no more than ${maxLength} characters long`,
      });
    }

    return errors;
  }

  /**
   * Sanitize string input
   *
   * @param value - String to sanitize
   * @returns Sanitized string (trimmed, basic XSS prevention)
   */
  static sanitizeString(value: string): string {
    if (typeof value !== 'string') {
      return '';
    }

    // Trim whitespace
    let sanitized = value.trim();

    // Basic XSS prevention (remove script tags)
    sanitized = sanitized.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
    sanitized = sanitized.replace(/<[^>]*>/g, ''); // Remove HTML tags

    return sanitized;
  }

  /**
   * Validate required field
   *
   * @param value - Value to check
   * @param fieldName - Field name for error messages
   * @returns ValidationError array
   */
  static validateRequired(value: any, fieldName: string): ValidationError[] {
    const errors: ValidationError[] = [];

    if (value === null || value === undefined || value === '') {
      errors.push({
        field: fieldName,
        message: `${fieldName} is required`,
      });
    }

    return errors;
  }

  /**
   * Combine multiple validation results
   *
   * @param validations - Array of ValidationError arrays
   * @returns Combined ValidationError array
   */
  static combineValidations(...validations: ValidationError[][]): ValidationError[] {
    return validations.flat();
  }

  /**
   * Check if there are any validation errors
   *
   * @param errors - ValidationError array
   * @returns True if there are errors
   */
  static hasErrors(errors: ValidationError[]): boolean {
    return errors.length > 0;
  }
}

/**
 * Registration validation utilities
 */
export class RegistrationValidator {
  /**
   * Validate registration input
   *
   * @param email - Email address
   * @param password - Password
   * @param firstName - Optional first name
   * @param lastName - Optional last name
   * @returns ValidationError array
   */
  static validateRegistration(
    email: string,
    password: string,
    firstName?: string,
    lastName?: string
  ): ValidationError[] {
    const errors: ValidationError[] = [];

    // Email validation
    const emailValidation = EmailValidator.validateEmail(email);
    if (!emailValidation.valid) {
      errors.push({
        field: 'email',
        message: emailValidation.error || 'Invalid email',
      });
    }

    // Password validation
    const passwordStrength = PasswordValidator.validatePasswordStrength(password);
    if (!passwordStrength.valid) {
      passwordStrength.errors.forEach(error => {
        errors.push({
          field: 'password',
          message: error,
        });
      });
    }

    // Name validation (optional but with length limits)
    if (firstName !== undefined) {
      errors.push(...InputValidator.validateStringLength(firstName, 'firstName', 0, 100));
    }

    if (lastName !== undefined) {
      errors.push(...InputValidator.validateStringLength(lastName, 'lastName', 0, 100));
    }

    return errors;
  }
}

/**
 * Login validation utilities
 */
export class LoginValidator {
  /**
   * Validate login input
   *
   * @param email - Email address
   * @param password - Password
   * @returns ValidationError array
   */
  static validateLogin(email: string, password: string): ValidationError[] {
    const errors: ValidationError[] = [];

    // Email validation (basic format check)
    const emailValidation = EmailValidator.validateEmail(email);
    if (!emailValidation.valid) {
      errors.push({
        field: 'email',
        message: emailValidation.error || 'Invalid email',
      });
    }

    // Password validation (just required)
    errors.push(...InputValidator.validateRequired(password, 'password'));

    return errors;
  }
}

/**
 * Project validation utilities
 */
export class ProjectValidator {
  /**
   * Validate project creation/update input
   *
   * @param name - Project name
   * @param description - Optional project description
   * @returns ValidationError array
   */
  static validateProject(
    name: string,
    description?: string
  ): ValidationError[] {
    const errors: ValidationError[] = [];

    // Name validation (required, 1-255 characters)
    errors.push(...InputValidator.validateRequired(name, 'name'));
    errors.push(...InputValidator.validateStringLength(name, 'name', 1, 255));

    // Description validation (optional, unlimited length but reasonable limit)
    if (description !== undefined) {
      errors.push(...InputValidator.validateStringLength(description, 'description', 0, 10000));
    }

    return errors;
  }

  /**
   * Validate project name specifically
   *
   * @param name - Project name
   * @returns ValidationError array
   */
  static validateProjectName(name: string): ValidationError[] {
    const errors: ValidationError[] = [];

    errors.push(...InputValidator.validateRequired(name, 'name'));
    errors.push(...InputValidator.validateStringLength(name, 'name', 1, 255));

    // Check for potentially problematic characters
    if (name.includes('<') || name.includes('>') || name.includes('&')) {
      errors.push({
        field: 'name',
        message: 'Project name contains invalid characters',
      });
    }

    return errors;
  }
}

/**
 * Task validation utilities
 */
export class TaskValidator {
  /**
   * Validate task creation/update input
   *
   * @param title - Task title
   * @param description - Optional task description
   * @param priority - Task priority (1-4)
   * @param status - Task status
   * @param deadline - Optional deadline
   * @returns ValidationError array
   */
  static validateTask(
    title: string,
    description?: string,
    priority?: number,
    status?: string,
    deadline?: Date
  ): ValidationError[] {
    const errors: ValidationError[] = [];

    // Title validation (required, 1-500 characters)
    errors.push(...InputValidator.validateRequired(title, 'title'));
    errors.push(...InputValidator.validateStringLength(title, 'title', 1, 500));

    // Description validation (optional, unlimited length but reasonable limit)
    if (description !== undefined) {
      errors.push(...InputValidator.validateStringLength(description, 'description', 0, 10000));
    }

    // Priority validation (1-4)
    if (priority !== undefined) {
      if (!Number.isInteger(priority) || priority < 1 || priority > 4) {
        errors.push({
          field: 'priority',
          message: 'Priority must be an integer between 1 and 4',
        });
      }
    }

    // Status validation
    if (status !== undefined) {
      const validStatuses = ['todo', 'in_progress', 'done', 'cancelled'];
      if (!validStatuses.includes(status)) {
        errors.push({
          field: 'status',
          message: 'Status must be one of: todo, in_progress, done, cancelled',
        });
      }
    }

    // Deadline validation (optional, must be future date if provided)
    if (deadline !== undefined) {
      const now = new Date();
      if (deadline <= now) {
        errors.push({
          field: 'deadline',
          message: 'Deadline must be in the future',
        });
      }
    }

    return errors;
  }

  /**
   * Validate task priority
   *
   * @param priority - Task priority
   * @returns ValidationError array
   */
  static validateTaskPriority(priority: number): ValidationError[] {
    const errors: ValidationError[] = [];

    if (!Number.isInteger(priority) || priority < 1 || priority > 4) {
      errors.push({
        field: 'priority',
        message: 'Priority must be an integer between 1 and 4 (1=Low, 2=Medium, 3=High, 4=Urgent)',
      });
    }

    return errors;
  }

  /**
   * Validate task status
   *
   * @param status - Task status
   * @returns ValidationError array
   */
  static validateTaskStatus(status: string): ValidationError[] {
    const errors: ValidationError[] = [];

    const validStatuses = ['todo', 'in_progress', 'done', 'cancelled'];
    if (!validStatuses.includes(status)) {
      errors.push({
        field: 'status',
        message: `Status must be one of: ${validStatuses.join(', ')}`,
      });
    }

    return errors;
  }

  /**
   * Validate deadline
   *
   * @param deadline - Task deadline
   * @returns ValidationError array
   */
  static validateDeadline(deadline: Date): ValidationError[] {
    const errors: ValidationError[] = [];

    const now = new Date();
    if (deadline <= now) {
      errors.push({
        field: 'deadline',
        message: 'Deadline must be in the future',
      });
    }

    return errors;
  }

  /**
   * Validate task title
   *
   * @param title - Task title
   * @returns ValidationError array
   */
  static validateTaskTitle(title: string): ValidationError[] {
    const errors: ValidationError[] = [];

    errors.push(...InputValidator.validateRequired(title, 'title'));
    errors.push(...InputValidator.validateStringLength(title, 'title', 1, 500));

    return errors;
  }
}

/**
 * Dependency validation utilities
 */
export class DependencyValidator {
  /**
   * UUID v4 regex pattern
   */
  private static readonly UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

  /**
   * Validate task ID format (UUID)
   *
   * @param taskId - Task ID to validate
   * @param fieldName - Field name for error messages
   * @returns ValidationError array
   */
  static validateTaskId(taskId: string, fieldName: string = 'taskId'): ValidationError[] {
    const errors: ValidationError[] = [];

    errors.push(...InputValidator.validateRequired(taskId, fieldName));

    if (taskId && !this.UUID_REGEX.test(taskId)) {
      errors.push({
        field: fieldName,
        message: `${fieldName} must be a valid UUID`,
      });
    }

    return errors;
  }

  /**
   * Validate dependency creation request
   *
   * @param parentTaskId - Parent task ID
   * @returns ValidationError array
   */
  static validateDependencyRequest(parentTaskId: string): ValidationError[] {
    const errors: ValidationError[] = [];

    errors.push(...InputValidator.validateRequired(parentTaskId, 'parent_task_id'));

    if (parentTaskId && !this.UUID_REGEX.test(parentTaskId)) {
      errors.push({
        field: 'parent_task_id',
        message: 'Parent task ID must be a valid UUID',
      });
    }

    return errors;
  }
}