/**
 * Button Component
 *
 * Reusable button component with variants, sizes, loading states, and icon support.
 * Supports both button and anchor tag rendering for navigation.
 */

import React from 'react'

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  children: React.ReactNode
  loading?: boolean
  leftIcon?: React.ReactNode
  rightIcon?: React.ReactNode
  fullWidth?: boolean
  as?: 'button' | 'a'
  href?: string
}

/**
 * Button component with variants, sizes, and loading states
 *
 * @example
 * ```tsx
 * <Button variant="primary" size="lg" loading={isLoading}>
 *   Submit
 * </Button>
 * ```
 *
 * @example
 * ```tsx
 * <Button as="a" href="/dashboard" leftIcon={<Icon />}>
 *   Go to Dashboard
 * </Button>
 * ```
 */
const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  children,
  className = '',
  loading = false,
  leftIcon,
  rightIcon,
  fullWidth = false,
  as = 'button',
  href,
  disabled,
  ...props
}) => {
  const baseClasses = 'btn'
  const variantClasses = `btn-${variant}`
  const sizeClasses = `btn-${size}`
  const stateClasses = [
    loading ? 'btn--loading' : '',
    fullWidth ? 'btn--full-width' : '',
    disabled || loading ? 'btn--disabled' : '',
  ]
    .filter(Boolean)
    .join(' ')
  const classes = `${baseClasses} ${variantClasses} ${sizeClasses} ${stateClasses} ${className}`.trim()

  const isDisabled = disabled || loading

  if (as === 'a') {
    return (
      <a
        className={classes}
        href={href}
        aria-disabled={isDisabled}
        {...(props as React.AnchorHTMLAttributes<HTMLAnchorElement>)}
      >
        {loading && <span className="btn-spinner" aria-hidden="true" />}
        {leftIcon && <span className="btn-icon btn-icon--left">{leftIcon}</span>}
        <span className="btn-content">{children}</span>
        {rightIcon && <span className="btn-icon btn-icon--right">{rightIcon}</span>}
      </a>
    )
  }

  return (
    <button
      className={classes}
      disabled={isDisabled}
      aria-busy={loading}
      aria-disabled={isDisabled}
      {...props}
    >
      {loading && <span className="btn-spinner" aria-hidden="true" />}
      {leftIcon && <span className="btn-icon btn-icon--left">{leftIcon}</span>}
      <span className="btn-content">{children}</span>
      {rightIcon && <span className="btn-icon btn-icon--right">{rightIcon}</span>}
    </button>
  )
}

export default Button
