/**
 * LoginForm Component
 *
 * Login form with email/password fields, validation, and error handling.
 * Integrates with authentication context for login functionality.
 */

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Input from '../common/Input';
import Button from '../common/Button';
import { validateEmail, validatePassword } from '../../utils/validation';

export interface LoginFormProps {
  onSubmit: (credentials: { email: string; password: string }) => Promise<void>;
  isLoading?: boolean;
  error?: string;
  onClearError?: () => void;
}

/**
 * LoginForm component for user authentication
 *
 * @example
 * ```tsx
 * <LoginForm
 *   onSubmit={handleLogin}
 *   isLoading={isLoading}
 *   error={error}
 *   onClearError={clearError}
 * />
 * ```
 */
const LoginForm: React.FC<LoginFormProps> = ({
  onSubmit,
  isLoading = false,
  error,
  onClearError,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState<string | undefined>();
  const [passwordError, setPasswordError] = useState<string | undefined>();
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  // Clear errors when user starts typing
  useEffect(() => {
    if (onClearError && error) {
      const timer = setTimeout(() => {
        onClearError();
      }, 5000); // Clear after 5 seconds
      return () => clearTimeout(timer);
    }
  }, [email, password, error, onClearError]);

  const validateField = (fieldName: string, value: string) => {
    if (fieldName === 'email') {
      const result = validateEmail(value);
      setEmailError(result.error);
      return result.isValid;
    }
    if (fieldName === 'password') {
      const result = validatePassword(value);
      setPasswordError(result.error);
      return result.isValid;
    }
    return true;
  };

  const handleBlur = (fieldName: string) => {
    setTouched((prev) => ({ ...prev, [fieldName]: true }));
    if (fieldName === 'email') {
      validateField('email', email);
    } else if (fieldName === 'password') {
      validateField('password', password);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Mark all fields as touched
    setTouched({ email: true, password: true });

    // Validate all fields
    const isEmailValid = validateField('email', email);
    const isPasswordValid = validateField('password', password);

    if (!isEmailValid || !isPasswordValid) {
      return;
    }

    // Clear previous errors
    setEmailError(undefined);
    setPasswordError(undefined);

    // Submit form
    await onSubmit({ email: email.trim(), password });
  };

  const isFormValid = email.trim().length > 0 && password.length > 0 && !emailError && !passwordError;

  return (
    <form className="auth-form" onSubmit={handleSubmit} noValidate>
      {error && (
        <div className="auth-form-error" role="alert">
          {error}
        </div>
      )}

      <div className="auth-form-field">
        <Input
          type="email"
          label="Email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (touched.email) {
              validateField('email', e.target.value);
            }
          }}
          onBlur={() => handleBlur('email')}
          error={touched.email ? emailError : undefined}
          placeholder="Enter your email"
          required
          fullWidth
          disabled={isLoading}
          autoComplete="email"
          aria-label="Email address"
        />
      </div>

      <div className="auth-form-field">
        <Input
          type="password"
          label="Password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (touched.password) {
              validateField('password', e.target.value);
            }
          }}
          onBlur={() => handleBlur('password')}
          error={touched.password ? passwordError : undefined}
          placeholder="Enter your password"
          required
          fullWidth
          disabled={isLoading}
          autoComplete="current-password"
          aria-label="Password"
        />
      </div>

      <div className="auth-form-field">
        <Link to="/forgot-password" className="auth-forgot-link">
          Forgot password?
        </Link>
      </div>

      <div className="auth-form-actions">
        <Button
          type="submit"
          variant="primary"
          fullWidth
          loading={isLoading}
          disabled={!isFormValid || isLoading}
        >
          Sign In
        </Button>
      </div>
    </form>
  );
};

export default LoginForm;

