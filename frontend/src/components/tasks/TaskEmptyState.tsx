/**
 * TaskEmptyState Component
 *
 * Empty state display when no tasks exist in project.
 * Encourages task creation with friendly messaging and CTA.
 */

import React from 'react';
import Button from '../common/Button';

export interface TaskEmptyStateProps {
  onCreateTask?: () => void;
  className?: string;
}

/**
 * TaskEmptyState component for empty task lists
 *
 * @example
 * ```tsx
 * <TaskEmptyState onCreateTask={handleCreateTask} />
 * ```
 */
const TaskEmptyState: React.FC<TaskEmptyStateProps> = ({ onCreateTask, className = '' }) => {
  return (
    <div className={`task-empty-state ${className}`}>
      <div className="task-empty-state-icon" aria-hidden="true">
        📋
      </div>
      <h3 className="task-empty-state-title">No tasks yet</h3>
      <p className="task-empty-state-message">
        Get started by creating your first task. Break down your project into manageable pieces and
        track your progress.
      </p>
      {onCreateTask && (
        <Button variant="primary" onClick={onCreateTask}>
          Create Your First Task
        </Button>
      )}
    </div>
  );
};

export default TaskEmptyState;

