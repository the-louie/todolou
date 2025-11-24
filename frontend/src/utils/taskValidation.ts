/**
 * Task Validation Utilities
 *
 * Task-specific validation functions for task forms.
 */

import { ValidationResult, validateRequired, validateMaxLength } from './validation';

/**
 * Validate task title
 *
 * @param title - Task title to validate
 * @returns Validation result with isValid boolean and optional error message
 */
export const validateTaskTitle = (title: string): ValidationResult => {
  const trimmed = title.trim();
  const requiredResult = validateRequired(trimmed, 'Task title');
  if (!requiredResult.isValid) {
    return requiredResult;
  }
  const lengthResult = validateMaxLength(trimmed, 500, 'Task title');
  if (!lengthResult.isValid) {
    return lengthResult;
  }
  return { isValid: true };
};

/**
 * Validate task description
 *
 * @param description - Task description to validate
 * @returns Validation result with isValid boolean and optional error message
 */
export const validateTaskDescription = (description: string): ValidationResult => {
  if (description.trim().length === 0) {
    return { isValid: true }; // Description is optional
  }
  const lengthResult = validateMaxLength(description.trim(), 5000, 'Description');
  if (!lengthResult.isValid) {
    return lengthResult;
  }
  return { isValid: true };
};

/**
 * Validate deadline date
 *
 * @param deadline - Deadline ISO date string to validate
 * @param allowPast - Whether to allow past dates (default: false)
 * @returns Validation result with isValid boolean and optional error message
 */
export const validateDeadline = (
  deadline: string,
  allowPast: boolean = false
): ValidationResult => {
  if (!deadline || deadline.trim().length === 0) {
    return { isValid: true }; // Deadline is optional
  }

  const deadlineDate = new Date(deadline);
  const now = new Date();

  // Check if date is valid
  if (isNaN(deadlineDate.getTime())) {
    return { isValid: false, error: 'Please enter a valid date' };
  }

  // Check if date is in the past (if not allowed)
  if (!allowPast && deadlineDate < now) {
    return { isValid: false, error: 'Deadline cannot be in the past' };
  }

  return { isValid: true };
};

/**
 * Validate priority value
 *
 * @param priority - Priority number to validate
 * @returns Validation result with isValid boolean and optional error message
 */
export const validatePriority = (priority: number): ValidationResult => {
  if (priority === undefined || priority === null) {
    return { isValid: false, error: 'Priority is required' };
  }
  if (priority < 0 || priority > 3) {
    return { isValid: false, error: 'Priority must be between 0 and 3' };
  }
  return { isValid: true };
};

/**
 * Validate status value
 *
 * @param status - Status string to validate
 * @returns Validation result with isValid boolean and optional error message
 */
export const validateStatus = (status: string): ValidationResult => {
  if (!status || status.trim().length === 0) {
    return { isValid: false, error: 'Status is required' };
  }
  const validStatuses = ['todo', 'in_progress', 'done', 'cancelled'];
  if (!validStatuses.includes(status)) {
    return { isValid: false, error: 'Status must be a valid value' };
  }
  return { isValid: true };
};

