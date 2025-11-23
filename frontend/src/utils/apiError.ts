/**
 * API Error Handling Utilities
 *
 * Provides utilities for error type detection, user-friendly error message mapping,
 * and error logging for debugging.
 */

import { ApiError } from '../services/api.ts';

export enum ErrorType {
  NETWORK = 'network',
  AUTH = 'auth',
  VALIDATION = 'validation',
  SERVER = 'server',
  CLIENT = 'client',
  UNKNOWN = 'unknown',
}

/**
 * Detect the type of error from an API response
 */
export function detectErrorType(error: ApiError | Error | unknown): ErrorType {
  // Handle ApiError instances
  if (error && typeof error === 'object' && 'status' in error) {
    const apiError = error as ApiError;

    if (apiError.status >= 400 && apiError.status < 500) {
      if (apiError.status === 401 || apiError.status === 403) {
        return ErrorType.AUTH;
      }
      if (apiError.status === 422 && apiError.errors) {
        return ErrorType.VALIDATION;
      }
      return ErrorType.CLIENT;
    }

    if (apiError.status >= 500) {
      return ErrorType.SERVER;
    }
  }

  // Handle network errors
  if (error instanceof TypeError && error.message.includes('fetch')) {
    return ErrorType.NETWORK;
  }

  // Handle other Error instances
  if (error instanceof Error) {
    if (error.message.includes('network') || error.message.includes('connection')) {
      return ErrorType.NETWORK;
    }
    if (error.message.includes('auth') || error.message.includes('unauthorized')) {
      return ErrorType.AUTH;
    }
  }

  return ErrorType.UNKNOWN;
}

/**
 * Convert technical error messages to user-friendly messages
 */
export function getUserFriendlyMessage(error: ApiError | Error | unknown): string {
  const errorType = detectErrorType(error);

  switch (errorType) {
    case ErrorType.NETWORK:
      return 'Unable to connect to the server. Please check your internet connection and try again.';

    case ErrorType.AUTH:
      return 'You need to sign in to continue.';

    case ErrorType.VALIDATION:
      if (error && typeof error === 'object' && 'errors' in error && error.errors) {
        const validationErrors = error.errors as Record<string, string[]>;
        const firstField = Object.keys(validationErrors)[0];
        if (firstField && validationErrors[firstField].length > 0) {
          return validationErrors[firstField][0];
        }
      }
      return 'Please check your input and try again.';

    case ErrorType.SERVER:
      return 'Something went wrong on our end. Please try again later.';

    case ErrorType.CLIENT:
      if (error && typeof error === 'object' && 'message' in error) {
        return (error as { message: string }).message;
      }
      return 'Invalid request. Please try again.';

    default:
      // For ApiError instances, use the provided message
      if (error && typeof error === 'object' && 'message' in error) {
        return (error as { message: string }).message;
      }

      // For regular Error instances
      if (error instanceof Error) {
        return error.message;
      }

      return 'An unexpected error occurred. Please try again.';
  }
}

/**
 * Get detailed error information for logging/debugging
 */
export function getErrorDetails(error: ApiError | Error | unknown): {
  type: ErrorType;
  message: string;
  status?: number;
  errors?: Record<string, string[]>;
  stack?: string;
  originalError: unknown;
} {
  const errorType = detectErrorType(error);

  const details = {
    type: errorType,
    message: getUserFriendlyMessage(error),
    originalError: error,
  } as any;

  // Extract additional information from ApiError
  if (error && typeof error === 'object' && 'status' in error) {
    const apiError = error as ApiError;
    details.status = apiError.status;
    details.errors = apiError.errors;
  }

  // Extract stack trace from Error instances
  if (error instanceof Error) {
    details.stack = error.stack;
  }

  return details;
}

/**
 * Log error details for debugging (only in development)
 */
export function logError(error: ApiError | Error | unknown, context?: string): void {
  const details = getErrorDetails(error);

  const logMessage = context
    ? `[${context}] ${details.type.toUpperCase()} Error: ${details.message}`
    : `${details.type.toUpperCase()} Error: ${details.message}`;

  console.error(logMessage, {
    status: details.status,
    errors: details.errors,
    stack: details.stack,
    originalError: details.originalError,
  });

  // In production, you might want to send this to an error reporting service
  // like Sentry, LogRocket, or similar
  if (import.meta.env.PROD) {
    // Example: sendToErrorReporting(details);
  }
}

/**
 * Check if an error should trigger a logout (auth errors)
 */
export function shouldLogout(error: ApiError | Error | unknown): boolean {
  const errorType = detectErrorType(error);
  return errorType === ErrorType.AUTH;
}

/**
 * Check if an error is retryable
 */
export function isRetryable(error: ApiError | Error | unknown): boolean {
  const errorType = detectErrorType(error);

  // Network errors are often retryable
  if (errorType === ErrorType.NETWORK) {
    return true;
  }

  // Server errors (5xx) might be retryable after a delay
  if (errorType === ErrorType.SERVER) {
    if (error && typeof error === 'object' && 'status' in error) {
      const status = (error as { status: number }).status;
      // 502, 503, 504 are often temporary
      return status >= 502 && status <= 504;
    }
  }

  return false;
}

/**
 * Create a standardized error object for consistent error handling
 */
export function createError(
  type: ErrorType,
  message: string,
  status?: number,
  errors?: Record<string, string[]>
): ApiError {
  return {
    message,
    status: status || 0,
    errors,
  };
}

/**
 * Handle common error scenarios with appropriate actions
 */
export function handleCommonError(
  error: ApiError | Error | unknown,
  actions?: {
    onAuthError?: () => void;
    onNetworkError?: () => void;
    onRetry?: () => void;
    onGenericError?: (message: string) => void;
  }
): void {
  const errorType = detectErrorType(error);
  const message = getUserFriendlyMessage(error);

  switch (errorType) {
    case ErrorType.AUTH:
      actions?.onAuthError?.();
      break;

    case ErrorType.NETWORK:
      actions?.onNetworkError?.();
      break;

    case ErrorType.SERVER:
      if (isRetryable(error)) {
        actions?.onRetry?.();
      } else {
        actions?.onGenericError?.(message);
      }
      break;

    default:
      actions?.onGenericError?.(message);
      break;
  }
}
