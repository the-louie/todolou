/**
 * Input Component
 *
 * Reusable form input component with consistent styling, validation, and accessibility support.
 * Supports text, email, password, textarea, number, and date input types with error states and helper text.
 */

import React, { forwardRef, useState } from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  fullWidth?: boolean;
  variant?: 'default' | 'outlined' | 'filled';
  as?: 'input' | 'textarea';
  // Password strength indicator props
  showStrengthIndicator?: boolean;
  strength?: 'weak' | 'medium' | 'strong';
}

/**
 * Input component for form fields
 *
 * @example
 * ```tsx
 * <Input
 *   label="Email"
 *   type="email"
 *   placeholder="Enter your email"
 *   error={errors.email}
 * />
 * ```
 *
 * @example
 * ```tsx
 * <Input
 *   label="Description"
 *   as="textarea"
 *   rows={4}
 *   helperText="Provide a detailed description"
 * />
 * ```
 */
const Input = forwardRef<HTMLInputElement | HTMLTextAreaElement, InputProps>(
  (
    {
      label,
      error,
      helperText,
      fullWidth = false,
      variant = 'default',
      as = 'input',
      type = 'text',
      className = '',
      required,
      disabled,
      showStrengthIndicator = false,
      strength,
      ...props
    },
    ref
  ) => {
    const [showPassword, setShowPassword] = useState(false);
    const isPassword = type === 'password';
    const inputId = props.id || `input-${label?.toLowerCase().replace(/\s+/g, '-') || 'field'}`;
    const errorId = error ? `${inputId}-error` : undefined;
    const helperId = helperText ? `${inputId}-helper` : undefined;
    const describedBy = [errorId, helperId].filter(Boolean).join(' ') || undefined;

    const baseClasses = 'input';
    const variantClasses = `input--${variant}`;
    const stateClasses = [
      error ? 'input--error' : '',
      disabled ? 'input--disabled' : '',
      fullWidth ? 'input--full-width' : '',
    ]
      .filter(Boolean)
      .join(' ');
    const inputClasses = `${baseClasses} ${variantClasses} ${stateClasses} ${className}`.trim();

    const handlePasswordToggle = () => {
      setShowPassword((prev) => !prev);
    };

    const inputElement =
      as === 'textarea' ? (
        <textarea
          {...(props as React.TextareaHTMLAttributes<HTMLTextAreaElement>)}
          id={inputId}
          ref={ref as React.Ref<HTMLTextAreaElement>}
          className={inputClasses}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          aria-required={required}
        />
      ) : (
        <input
          {...props}
          type={isPassword && showPassword ? 'text' : type}
          id={inputId}
          ref={ref as React.Ref<HTMLInputElement>}
          className={inputClasses}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          aria-required={required}
        />
      );

    return (
      <div className={`input-wrapper ${fullWidth ? 'input-wrapper--full-width' : ''}`}>
        {label && (
          <label htmlFor={inputId} className="input-label">
            {label}
            {required && <span className="input-required" aria-label="required">*</span>}
          </label>
        )}
        <div className="input-container">
          {inputElement}
          {isPassword && (
            <button
              type="button"
              className="input-password-toggle"
              onClick={handlePasswordToggle}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              tabIndex={-1}
            >
              {showPassword ? '👁️' : '👁️‍🗨️'}
            </button>
          )}
        </div>
        {error && (
          <div id={errorId} className="input-error" role="alert">
            {error}
          </div>
        )}
        {helperText && !error && (
          <div id={helperId} className="input-helper">
            {helperText}
          </div>
        )}
        {showStrengthIndicator && isPassword && strength && (
          <div className={`password-strength password-strength-${strength}`} aria-label={`Password strength: ${strength}`}>
            <div className="password-strength-bar">
              <div className={`password-strength-fill password-strength-fill-${strength}`} />
            </div>
            <span className="password-strength-text">
              Strength: <strong>{strength.charAt(0).toUpperCase() + strength.slice(1)}</strong>
            </span>
          </div>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

export default Input;

