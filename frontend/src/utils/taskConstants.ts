/**
 * Task Constants and Utilities
 *
 * Defines consistent priority and status values, mappings, and utility functions
 * for task management. Ensures consistency between display values and API values.
 */

/**
 * Priority levels with numeric values
 * Backend uses: 0=Low, 1=Medium, 2=High, 3=Urgent
 */
export enum Priority {
  Low = 0,
  Medium = 1,
  High = 2,
  Urgent = 3,
}

/**
 * Status values as strings (matching backend API)
 * Backend uses lowercase with underscores: "todo", "in_progress", "done", "cancelled"
 */
export enum TaskStatus {
  Todo = 'todo',
  InProgress = 'in_progress',
  Done = 'done',
  Cancelled = 'cancelled',
}

/**
 * Priority display labels
 */
export const PRIORITY_LABELS: Record<Priority, string> = {
  [Priority.Low]: 'Low',
  [Priority.Medium]: 'Medium',
  [Priority.High]: 'High',
  [Priority.Urgent]: 'Urgent',
};

/**
 * Status display labels
 */
export const STATUS_LABELS: Record<TaskStatus, string> = {
  [TaskStatus.Todo]: 'Todo',
  [TaskStatus.InProgress]: 'In Progress',
  [TaskStatus.Done]: 'Done',
  [TaskStatus.Cancelled]: 'Cancelled',
};

/**
 * Priority color mapping for visual indicators
 */
export const PRIORITY_COLORS: Record<Priority, string> = {
  [Priority.Low]: 'var(--color-primary)',
  [Priority.Medium]: 'var(--color-warning)',
  [Priority.High]: 'var(--color-warning-dark)',
  [Priority.Urgent]: 'var(--color-error)',
};

/**
 * Status color mapping for badges
 */
export const STATUS_COLORS: Record<TaskStatus, string> = {
  [TaskStatus.Todo]: 'var(--color-text-muted)',
  [TaskStatus.InProgress]: 'var(--color-primary)',
  [TaskStatus.Done]: 'var(--color-success)',
  [TaskStatus.Cancelled]: 'var(--color-error)',
};

/**
 * Get priority label from numeric value
 *
 * @param priority - Priority number (0-3)
 * @returns Display label for priority
 */
export const getPriorityLabel = (priority: number): string => {
  if (priority in PRIORITY_LABELS) {
    return PRIORITY_LABELS[priority as Priority];
  }
  return 'Unknown';
};

/**
 * Get priority color from numeric value
 *
 * @param priority - Priority number (0-3)
 * @returns CSS color variable for priority
 */
export const getPriorityColor = (priority: number): string => {
  if (priority in PRIORITY_COLORS) {
    return PRIORITY_COLORS[priority as Priority];
  }
  return 'var(--color-text-muted)';
};

/**
 * Get status label from string value
 *
 * @param status - Status string (todo, in_progress, done, cancelled)
 * @returns Display label for status
 */
export const getStatusLabel = (status: string): string => {
  if (status in STATUS_LABELS) {
    return STATUS_LABELS[status as TaskStatus];
  }
  return status.charAt(0).toUpperCase() + status.slice(1).replace(/_/g, ' ');
};

/**
 * Get status color from string value
 *
 * @param status - Status string (todo, in_progress, done, cancelled)
 * @returns CSS color variable for status
 */
export const getStatusColor = (status: string): string => {
  if (status in STATUS_COLORS) {
    return STATUS_COLORS[status as TaskStatus];
  }
  return 'var(--color-text-muted)';
};

/**
 * Check if priority value is valid
 *
 * @param priority - Priority number to validate
 * @returns True if priority is valid (0-3)
 */
export const isValidPriority = (priority: number): boolean => {
  return priority >= Priority.Low && priority <= Priority.Urgent;
};

/**
 * Check if status value is valid
 *
 * @param status - Status string to validate
 * @returns True if status is valid
 */
export const isValidStatus = (status: string): boolean => {
  return Object.values(TaskStatus).includes(status as TaskStatus);
};

/**
 * Get all priority options for dropdowns
 */
export const getPriorityOptions = () => {
  return Object.values(Priority)
    .filter((v) => typeof v === 'number')
    .map((priority) => ({
      value: priority as Priority,
      label: PRIORITY_LABELS[priority as Priority],
    }));
};

/**
 * Get all status options for dropdowns
 */
export const getStatusOptions = () => {
  return Object.values(TaskStatus).map((status) => ({
    value: status,
    label: STATUS_LABELS[status],
  }));
};

/**
 * Calculate deadline urgency level
 *
 * @param deadline - ISO date string
 * @returns Urgency level: 'overdue', 'due-soon', or 'on-time'
 */
export const calculateDeadlineUrgency = (
  deadline: string | undefined
): 'overdue' | 'due-soon' | 'on-time' | null => {
  if (!deadline) return null;

  const deadlineDate = new Date(deadline);
  const now = new Date();
  const diffMs = deadlineDate.getTime() - now.getTime();
  const diffHours = diffMs / (1000 * 60 * 60);

  if (diffMs < 0) {
    return 'overdue';
  } else if (diffHours <= 48) {
    return 'due-soon';
  } else {
    return 'on-time';
  }
};

/**
 * Get days until deadline
 *
 * @param deadline - ISO date string
 * @returns Number of days until deadline (negative if overdue)
 */
export const getDaysUntilDeadline = (deadline: string | undefined): number | null => {
  if (!deadline) return null;

  const deadlineDate = new Date(deadline);
  const now = new Date();
  const diffMs = deadlineDate.getTime() - now.getTime();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
};

/**
 * Format deadline for display
 *
 * @param deadline - ISO date string
 * @returns Formatted date string
 */
export const formatDeadline = (deadline: string | undefined): string => {
  if (!deadline) return '';

  const date = new Date(deadline);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

