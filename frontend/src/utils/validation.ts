/**
 * Form Validation Utilities
 *
 * Reusable validation functions for form fields including email, password,
 * and other common validation rules.
 */

export interface ValidationResult {
  isValid: boolean;
  error?: string;
}

export interface PasswordValidationResult extends ValidationResult {
  strength?: 'weak' | 'medium' | 'strong';
}

/**
 * Validate email format
 *
 * @param email - Email address to validate
 * @returns Validation result with isValid boolean and optional error message
 */
export const validateEmail = (email: string): ValidationResult => {
  if (!email || email.trim().length === 0) {
    return { isValid: false, error: 'Email is required' };
  }

  // Simplified email regex (RFC 5322 compliant would be more complex)
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(email.trim())) {
    return { isValid: false, error: 'Please enter a valid email address' };
  }

  // Check for common typos
  const commonTypos: Record<string, string> = {
    'gmial.com': 'gmail.com',
    'gmai.com': 'gmail.com',
    'yahooo.com': 'yahoo.com',
    'yaho.com': 'yahoo.com',
    'hotmai.com': 'hotmail.com',
    'hotmial.com': 'hotmail.com',
  };

  const domain = email.split('@')[1]?.toLowerCase();
  if (domain && commonTypos[domain]) {
    return {
      isValid: false,
      error: `Did you mean ${email.split('@')[0]}@${commonTypos[domain]}?`,
    };
  }

  return { isValid: true };
};

/**
 * Validate password and calculate strength
 *
 * @param password - Password to validate
 * @returns Validation result with isValid boolean, optional error message, and strength level
 */
export const validatePassword = (password: string): PasswordValidationResult => {
  if (!password || password.length === 0) {
    return { isValid: false, error: 'Password is required', strength: 'weak' };
  }

  if (password.length < 8) {
    return {
      isValid: false,
      error: 'Password must be at least 8 characters long',
      strength: 'weak',
    };
  }

  // Check for at least one letter and one number
  const hasLetter = /[a-zA-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecialChar = /[^a-zA-Z0-9]/.test(password);

  if (!hasLetter || !hasNumber) {
    return {
      isValid: false,
      error: 'Password must contain at least one letter and one number',
      strength: 'weak',
    };
  }

  // Calculate strength
  let strength: 'weak' | 'medium' | 'strong' = 'weak';

  if (password.length >= 8 && hasLetter && hasNumber) {
    strength = 'medium';
  }

  if (password.length >= 8 && hasLetter && hasNumber && hasSpecialChar) {
    strength = 'strong';
  }

  return { isValid: true, strength };
};

/**
 * Validate password match (for confirm password field)
 *
 * @param password - Original password
 * @param confirmPassword - Password confirmation
 * @returns Validation result with isValid boolean and optional error message
 */
export const validatePasswordMatch = (
  password: string,
  confirmPassword: string
): ValidationResult => {
  if (!confirmPassword || confirmPassword.length === 0) {
    return { isValid: false, error: 'Please confirm your password' };
  }

  if (password !== confirmPassword) {
    return { isValid: false, error: 'Passwords do not match' };
  }

  return { isValid: true };
};

/**
 * Validate required field
 *
 * @param value - Field value to validate
 * @param fieldName - Name of the field for error message
 * @returns Validation result with isValid boolean and optional error message
 */
export const validateRequired = (value: string, fieldName: string): ValidationResult => {
  if (!value || value.trim().length === 0) {
    return { isValid: false, error: `${fieldName} is required` };
  }

  return { isValid: true };
};

/**
 * Validate maximum length
 *
 * @param value - Field value to validate
 * @param maxLength - Maximum allowed length
 * @param fieldName - Name of the field for error message
 * @returns Validation result with isValid boolean and optional error message
 */
export const validateMaxLength = (
  value: string,
  maxLength: number,
  fieldName: string
): ValidationResult => {
  if (value && value.length > maxLength) {
    return {
      isValid: false,
      error: `${fieldName} must be no more than ${maxLength} characters`,
    };
  }

  return { isValid: true };
};

