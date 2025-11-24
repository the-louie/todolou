/**
 * TaskCardSkeleton Component
 *
 * Loading skeleton for task cards during data fetch.
 * Matches TaskCard layout with animated loading effect.
 */

import React from 'react';

export interface TaskCardSkeletonProps {
  count?: number;
  layout?: 'grid' | 'list';
  className?: string;
}

/**
 * TaskCardSkeleton component for loading states
 *
 * @example
 * ```tsx
 * <TaskCardSkeleton count={6} layout="grid" />
 * ```
 */
const TaskCardSkeleton: React.FC<TaskCardSkeletonProps> = ({
  count = 1,
  layout = 'grid',
  className = '',
}) => {
  return (
    <>
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className={`task-card-skeleton task-card-skeleton--${layout} ${className}`}
          aria-label="Loading task"
        >
          <div className="task-card-skeleton-header">
            <div className="task-card-skeleton-title" />
            <div className="task-card-skeleton-badge" />
          </div>
          <div className="task-card-skeleton-description" />
          <div className="task-card-skeleton-description" style={{ width: '80%' }} />
          <div className="task-card-skeleton-footer">
            <div className="task-card-skeleton-meta" />
            <div className="task-card-skeleton-actions" />
          </div>
        </div>
      ))}
    </>
  );
};

export default TaskCardSkeleton;

