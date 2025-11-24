/**
 * TaskList Component
 *
 * Display tasks in a project with filtering, sorting, and layout options.
 * Supports grid and list layouts with empty, loading, and error states.
 */

import React, { useMemo } from 'react';
import type { TaskResponse } from '../../services/task.service';
import TaskCard from './TaskCard';
import TaskCardSkeleton from './TaskCardSkeleton';
import TaskEmptyState from './TaskEmptyState';
import TaskFilterControls, { TaskFilter, TaskSort } from './TaskFilterControls';

export interface TaskListProps {
  tasks: TaskResponse[];
  isLoading?: boolean;
  error?: string;
  onTaskClick?: (taskId: string) => void;
  onTaskEdit?: (taskId: string) => void;
  onTaskDelete?: (taskId: string) => void;
  onTaskStatusChange?: (taskId: string, status: string) => void;
  layout?: 'grid' | 'list';
  filter?: TaskFilter;
  sort?: TaskSort;
  onFilterChange?: (filter: TaskFilter) => void;
  onSortChange?: (sort: TaskSort) => void;
  onClearFilters?: () => void;
  onCreateTask?: () => void;
  className?: string;
}

/**
 * TaskList component for displaying tasks
 *
 * @example
 * ```tsx
 * <TaskList
 *   tasks={tasks}
 *   isLoading={isLoading}
 *   onTaskClick={(id) => navigate(`/tasks/${id}`)}
 *   layout="grid"
 *   filter={filter}
 *   sort={sort}
 * />
 * ```
 */
const TaskList: React.FC<TaskListProps> = ({
  tasks,
  isLoading = false,
  error,
  onTaskClick,
  onTaskEdit,
  onTaskDelete,
  onTaskStatusChange,
  layout = 'grid',
  filter,
  sort = 'created-desc',
  onFilterChange,
  onSortChange,
  onClearFilters,
  onCreateTask,
  className = '',
}) => {
  const { user } = useAuthContext();

  // Filter and sort tasks
  const filteredAndSortedTasks = useMemo(() => {
    let filtered = tasks;

    // Apply filters
    if (filter?.status) {
      filtered = filtered.filter((t) => t.status === filter.status);
    }
    if (filter?.priority !== undefined) {
      filtered = filtered.filter((t) => t.priority === filter.priority);
    }
    if (filter?.assignee_id) {
      if (filter.assignee_id === 'unassigned') {
        filtered = filtered.filter((t) => !t.assignee_id);
      } else if (filter.assignee_id === 'me' && user) {
        filtered = filtered.filter((t) => t.assignee_id === user.id);
      } else {
        filtered = filtered.filter((t) => t.assignee_id === filter.assignee_id);
      }
    }

    // Apply sort
    const sorted = [...filtered].sort((a, b) => {
      switch (sort) {
        case 'deadline-asc':
          if (!a.deadline && !b.deadline) return 0;
          if (!a.deadline) return 1;
          if (!b.deadline) return -1;
          return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
        case 'deadline-desc':
          if (!a.deadline && !b.deadline) return 0;
          if (!a.deadline) return 1;
          if (!b.deadline) return -1;
          return new Date(b.deadline).getTime() - new Date(a.deadline).getTime();
        case 'priority-desc':
          return b.priority - a.priority;
        case 'priority-asc':
          return a.priority - b.priority;
        case 'created-desc':
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        case 'updated-desc':
          return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
        case 'title-asc':
          return a.title.localeCompare(b.title);
        case 'title-desc':
          return b.title.localeCompare(a.title);
        default:
          return 0;
      }
    });

    return sorted;
  }, [tasks, filter, sort]);

  if (isLoading) {
    return (
      <div className={`task-list task-list--${layout} ${className}`}>
        <TaskCardSkeleton count={6} layout={layout} />
      </div>
    );
  }

  if (error) {
    return (
      <div className={`task-list task-list--error ${className}`}>
        <div className="task-list-error" role="alert">
          <p className="task-list-error-message">{error}</p>
        </div>
      </div>
    );
  }

  if (filteredAndSortedTasks.length === 0 && tasks.length === 0) {
    return (
      <div className={`task-list task-list--empty ${className}`}>
        <TaskEmptyState onCreateTask={onCreateTask} />
      </div>
    );
  }

  if (filteredAndSortedTasks.length === 0) {
    return (
      <div className={`task-list task-list--empty ${className}`}>
        <div className="task-empty-state">
          <p className="task-empty-state-message">No tasks match the current filters.</p>
          {onClearFilters && (
            <button className="btn btn-secondary" onClick={onClearFilters}>
              Clear Filters
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={`task-list task-list--${layout} ${className}`}>
      {filter && onFilterChange && onSortChange && onClearFilters && (
        <TaskFilterControls
          filter={filter}
          sort={sort}
          onFilterChange={onFilterChange}
          onSortChange={onSortChange}
          onClearFilters={onClearFilters}
          className="task-list-filters"
        />
      )}
      <div className="task-list-items">
        {filteredAndSortedTasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            onClick={() => onTaskClick?.(task.id)}
            onEdit={() => onTaskEdit?.(task.id)}
            onDelete={() => onTaskDelete?.(task.id)}
            onStatusChange={(status) => onTaskStatusChange?.(task.id, status)}
            showAssignee={true}
          />
        ))}
      </div>
    </div>
  );
};

export default TaskList;

