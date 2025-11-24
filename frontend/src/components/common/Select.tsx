/**
 * Select Component
 *
 * Reusable select/dropdown component for forms with consistent styling,
 * validation, and accessibility support. Matches Input component styling.
 */

import React, { forwardRef } from 'react';

export interface SelectOption {
  value: string | number;
  label: string;
  disabled?: boolean;
}

export interface SelectProps {
  label?: string;
  value: string | number;
  onChange: (value: string | number) => void;
  options: SelectOption[];
  placeholder?: string;
  error?: string;
  helperText?: string;
  fullWidth?: boolean;
  disabled?: boolean;
  required?: boolean;
  className?: string;
  id?: string;
  onBlur?: () => void;
}

/**
 * Select component for dropdowns
 *
 * @example
 * ```tsx
 * <Select
 *   label="Priority"
 *   value={priority}
 *   onChange={setPriority}
 *   options={priorityOptions}
 *   error={errors.priority}
 * />
 * ```
 */
const Select = forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      label,
      value,
      onChange,
      options,
      placeholder,
      error,
      helperText,
      fullWidth = false,
      disabled = false,
      required = false,
      className = '',
      id,
      onBlur,
      ...props
    },
    ref
  ) => {
    const selectId =
      id || `select-${label?.toLowerCase().replace(/\s+/g, '-') || 'field'}`;
    const errorId = error ? `${selectId}-error` : undefined;
    const helperId = helperText ? `${selectId}-helper` : undefined;
    const describedBy = [errorId, helperId].filter(Boolean).join(' ') || undefined;

    const baseClasses = 'select';
    const stateClasses = [
      error ? 'select--error' : '',
      disabled ? 'select--disabled' : '',
      fullWidth ? 'select--full-width' : '',
    ]
      .filter(Boolean)
      .join(' ');
    const selectClasses = `${baseClasses} ${stateClasses} ${className}`.trim();

    const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
      const selectedValue = e.target.value;
      // Convert to number if option value is numeric
      const option = options.find((opt) => String(opt.value) === selectedValue);
      if (option && typeof option.value === 'number') {
        onChange(option.value);
      } else {
        onChange(selectedValue);
      }
    };

    return (
      <div className={`select-wrapper ${fullWidth ? 'select-wrapper--full-width' : ''}`}>
        {label && (
          <label htmlFor={selectId} className="select-label">
            {label}
            {required && <span className="select-required" aria-label="required">*</span>}
          </label>
        )}
        <div className="select-container">
          <select
            ref={ref}
            id={selectId}
            className={selectClasses}
            value={value}
            onChange={handleChange}
            onBlur={onBlur}
            disabled={disabled}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            aria-required={required}
            {...props}
          >
            {placeholder && (
              <option value="" disabled>
                {placeholder}
              </option>
            )}
            {options.map((option) => (
              <option
                key={option.value}
                value={option.value}
                disabled={option.disabled}
              >
                {option.label}
              </option>
            ))}
          </select>
        </div>
        {error && (
          <div id={errorId} className="select-error" role="alert">
            {error}
          </div>
        )}
        {helperText && !error && (
          <div id={helperId} className="select-helper">
            {helperText}
          </div>
        )}
      </div>
    );
  }
);

Select.displayName = 'Select';

export default Select;

