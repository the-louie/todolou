/**
 * RegisterForm Component
 *
 * Registration form with email, password, confirm password, and optional name fields.
 * Includes password strength indicator and comprehensive validation.
 */

import React, { useState, useEffect } from 'react';
import Input from '../common/Input';
import Button from '../common/Button';
import {
  validateEmail,
  validatePassword,
  validatePasswordMatch,
  validateMaxLength,
} from '../../utils/validation';

export interface RegisterFormProps {
  onSubmit: (userData: {
    email: string;
    password: string;
    first_name?: string;
    last_name?: string;
  }) => Promise<void>;
  isLoading?: boolean;
  error?: string;
  fieldErrors?: Record<string, string>;
  onClearError?: () => void;
}

/**
 * RegisterForm component for user registration
 *
 * @example
 * ```tsx
 * <RegisterForm
 *   onSubmit={handleRegister}
 *   isLoading={isLoading}
 *   error={error}
 *   fieldErrors={fieldErrors}
 *   onClearError={clearError}
 * />
 * ```
 */
const RegisterForm: React.FC<RegisterFormProps> = ({
  onSubmit,
  isLoading = false,
  error,
  fieldErrors = {},
  onClearError,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [emailError, setEmailError] = useState<string | undefined>();
  const [passwordError, setPasswordError] = useState<string | undefined>();
  const [confirmPasswordError, setConfirmPasswordError] = useState<string | undefined>();
  const [firstNameError, setFirstNameError] = useState<string | undefined>();
  const [lastNameError, setLastNameError] = useState<string | undefined>();
  const [passwordStrength, setPasswordStrength] = useState<'weak' | 'medium' | 'strong' | undefined>();
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  // Clear errors when user starts typing
  useEffect(() => {
    if (onClearError && error) {
      const timer = setTimeout(() => {
        onClearError();
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [email, password, confirmPassword, firstName, lastName, error, onClearError]);

  // Update field errors from API
  useEffect(() => {
    if (fieldErrors.email) setEmailError(fieldErrors.email);
    if (fieldErrors.password) setPasswordError(fieldErrors.password);
    if (fieldErrors.first_name) setFirstNameError(fieldErrors.first_name);
    if (fieldErrors.last_name) setLastNameError(fieldErrors.last_name);
  }, [fieldErrors]);

  const validateField = (fieldName: string, value: string) => {
    if (fieldName === 'email') {
      const result = validateEmail(value);
      setEmailError(result.error);
      return result.isValid;
    }
    if (fieldName === 'password') {
      const result = validatePassword(value);
      setPasswordError(result.error);
      setPasswordStrength(result.strength);
      return result.isValid;
    }
    if (fieldName === 'confirmPassword') {
      const result = validatePasswordMatch(password, value);
      setConfirmPasswordError(result.error);
      return result.isValid;
    }
    if (fieldName === 'firstName') {
      if (value.trim().length > 0) {
        const result = validateMaxLength(value.trim(), 100, 'First name');
        setFirstNameError(result.error);
        return result.isValid;
      }
      setFirstNameError(undefined);
      return true;
    }
    if (fieldName === 'lastName') {
      if (value.trim().length > 0) {
        const result = validateMaxLength(value.trim(), 100, 'Last name');
        setLastNameError(result.error);
        return result.isValid;
      }
      setLastNameError(undefined);
      return true;
    }
    return true;
  };

  const handleBlur = (fieldName: string) => {
    setTouched((prev) => ({ ...prev, [fieldName]: true }));
    if (fieldName === 'email') {
      validateField('email', email);
    } else if (fieldName === 'password') {
      validateField('password', password);
    } else if (fieldName === 'confirmPassword') {
      validateField('confirmPassword', confirmPassword);
    } else if (fieldName === 'firstName') {
      validateField('firstName', firstName);
    } else if (fieldName === 'lastName') {
      validateField('lastName', lastName);
    }
  };

  const handlePasswordChange = (value: string) => {
    setPassword(value);
    if (touched.password) {
      validateField('password', value);
    }
    // Re-validate confirm password if it's been touched
    if (touched.confirmPassword) {
      validateField('confirmPassword', confirmPassword);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Mark all fields as touched
    setTouched({
      email: true,
      password: true,
      confirmPassword: true,
      firstName: true,
      lastName: true,
    });

    // Validate all fields
    const isEmailValid = validateField('email', email);
    const isPasswordValid = validateField('password', password);
    const isConfirmPasswordValid = validateField('confirmPassword', confirmPassword);
    const isFirstNameValid = validateField('firstName', firstName);
    const isLastNameValid = validateField('lastName', lastName);

    if (!isEmailValid || !isPasswordValid || !isConfirmPasswordValid || !isFirstNameValid || !isLastNameValid) {
      return;
    }

    // Clear previous errors
    setEmailError(undefined);
    setPasswordError(undefined);
    setConfirmPasswordError(undefined);
    setFirstNameError(undefined);
    setLastNameError(undefined);

    // Prepare user data
    const userData: {
      email: string;
      password: string;
      first_name?: string;
      last_name?: string;
    } = {
      email: email.trim(),
      password,
    };

    if (firstName.trim()) {
      userData.first_name = firstName.trim();
    }
    if (lastName.trim()) {
      userData.last_name = lastName.trim();
    }

    // Submit form
    await onSubmit(userData);
  };

  const isFormValid =
    email.trim().length > 0 &&
    password.length > 0 &&
    confirmPassword.length > 0 &&
    !emailError &&
    !passwordError &&
    !confirmPasswordError &&
    !firstNameError &&
    !lastNameError;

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
          onChange={(e) => handlePasswordChange(e.target.value)}
          onBlur={() => handleBlur('password')}
          error={touched.password ? passwordError : undefined}
          placeholder="Create a password"
          required
          fullWidth
          disabled={isLoading}
          autoComplete="new-password"
          aria-label="Password"
          showStrengthIndicator={password.length > 0}
          strength={passwordStrength}
        />
      </div>

      <div className="auth-form-field">
        <Input
          type="password"
          label="Confirm Password"
          value={confirmPassword}
          onChange={(e) => {
            setConfirmPassword(e.target.value);
            if (touched.confirmPassword) {
              validateField('confirmPassword', e.target.value);
            }
          }}
          onBlur={() => handleBlur('confirmPassword')}
          error={touched.confirmPassword ? confirmPasswordError : undefined}
          placeholder="Confirm your password"
          required
          fullWidth
          disabled={isLoading}
          autoComplete="new-password"
          aria-label="Confirm password"
        />
      </div>

      <div className="auth-form-field">
        <Input
          type="text"
          label="First Name"
          value={firstName}
          onChange={(e) => {
            setFirstName(e.target.value);
            if (touched.firstName) {
              validateField('firstName', e.target.value);
            }
          }}
          onBlur={() => handleBlur('firstName')}
          error={touched.firstName ? firstNameError : undefined}
          placeholder="Enter your first name (optional)"
          fullWidth
          disabled={isLoading}
          autoComplete="given-name"
          aria-label="First name"
        />
      </div>

      <div className="auth-form-field">
        <Input
          type="text"
          label="Last Name"
          value={lastName}
          onChange={(e) => {
            setLastName(e.target.value);
            if (touched.lastName) {
              validateField('lastName', e.target.value);
            }
          }}
          onBlur={() => handleBlur('lastName')}
          error={touched.lastName ? lastNameError : undefined}
          placeholder="Enter your last name (optional)"
          fullWidth
          disabled={isLoading}
          autoComplete="family-name"
          aria-label="Last name"
        />
      </div>

      <div className="auth-form-actions">
        <Button
          type="submit"
          variant="primary"
          fullWidth
          loading={isLoading}
          disabled={!isFormValid || isLoading}
        >
          Create Account
        </Button>
      </div>
    </form>
  );
};

export default RegisterForm;

