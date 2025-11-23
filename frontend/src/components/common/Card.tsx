/**
 * Card Component
 *
 * Reusable card component with variants, hover effects, and interactive states.
 * Supports clickable cards, header actions, footer sections, and images.
 */

import React from 'react'

export interface CardProps {
  title?: string
  children: React.ReactNode
  className?: string
  onClick?: () => void
  hoverable?: boolean
  variant?: 'elevated' | 'outlined' | 'flat'
  headerActions?: React.ReactNode
  footer?: React.ReactNode
  image?: string
}

/**
 * Card component with variants and interactive states
 *
 * @example
 * ```tsx
 * <Card title="Project Name" hoverable onClick={handleClick}>
 *   Project content
 * </Card>
 * ```
 *
 * @example
 * ```tsx
 * <Card
 *   variant="elevated"
 *   title="Task"
 *   headerActions={<Button>Edit</Button>}
 *   footer={<Button>Save</Button>}
 * >
 *   Task details
 * </Card>
 * ```
 */
const Card: React.FC<CardProps> = ({
  title,
  children,
  className = '',
  onClick,
  hoverable = false,
  variant = 'elevated',
  headerActions,
  footer,
  image,
}) => {
  const baseClasses = 'card'
  const variantClasses = `card--${variant}`
  const stateClasses = [
    onClick ? 'card--clickable' : '',
    hoverable ? 'card--hoverable' : '',
  ]
    .filter(Boolean)
    .join(' ')
  const classes = `${baseClasses} ${variantClasses} ${stateClasses} ${className}`.trim()

  const handleClick = () => {
    if (onClick) {
      onClick()
    }
  }

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (onClick && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault()
      onClick()
    }
  }

  const cardContent = (
    <>
      {image && (
        <div className="card-image">
          <img src={image} alt={title || 'Card image'} />
        </div>
      )}
      {(title || headerActions) && (
        <div className="card-header">
          {title && <h3 className="card-title">{title}</h3>}
          {headerActions && <div className="card-header-actions">{headerActions}</div>}
        </div>
      )}
      <div className="card-content">{children}</div>
      {footer && <div className="card-footer">{footer}</div>}
    </>
  )

  if (onClick) {
    return (
      <div
        className={classes}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        role="button"
        tabIndex={0}
        aria-label={title || 'Clickable card'}
      >
        {cardContent}
      </div>
    )
  }

  return <div className={classes}>{cardContent}</div>
}

export default Card
