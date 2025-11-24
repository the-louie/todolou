/**
 * Task-related type definitions for ToDoLo
 *
 * These types correspond to the tasks table in the database schema.
 * All fields match the database schema constraints and types.
 */

import { UserResponse } from './user.types.js';
import { ProjectResponse } from './project.types.js';

export type TaskPriority = 1 | 2 | 3 | 4; // 1=Low, 2=Medium, 3=High, 4=Urgent
export type TaskStatus = 'todo' | 'in_progress' | 'done' | 'cancelled';

export interface Task {
  /** UUID primary key */
  id: string;

  /** Task title (required, 1-500 characters) */
  title: string;

  /** Optional detailed task description */
  description: string | null;

  /** Parent project reference */
  project_id: string;

  /** Assigned user (optional) */
  assignee_id: string | null;

  /** Task priority (1=Low, 2=Medium, 3=High, 4=Urgent) */
  priority: TaskPriority;

  /** Task status enumeration */
  status: TaskStatus;

  /** Optional completion deadline */
  deadline: Date | null;

  /** Task creation timestamp */
  created_at: Date;

  /** Last task modification timestamp */
  updated_at: Date;

  /** Number of direct parent dependencies (computed column, maintained by application logic) */
  parent_count: number;

  /** Whether task has any unfinished parent dependencies (computed column, maintained by application logic) */
  has_unfinished_dependencies: boolean;
}

export interface TaskResponse {
  /** UUID primary key */
  id: string;

  /** Task title */
  title: string;

  /** Optional detailed task description */
  description: string | null;

  /** Parent project reference */
  project_id: string;

  /** Assigned user (optional) */
  assignee_id: string | null;

  /** Task priority */
  priority: TaskPriority;

  /** Task status */
  status: TaskStatus;

  /** Optional completion deadline */
  deadline: Date | null;

  /** Task creation timestamp */
  created_at: Date;

  /** Last task modification timestamp */
  updated_at: Date;

  /** Number of direct parent dependencies */
  parent_count: number;

  /** Whether task has any unfinished parent dependencies */
  has_unfinished_dependencies: boolean;

  /** Populated assignee information (optional, for detailed responses) */
  assignee?: UserResponse;

  /** Populated project information (optional, for detailed responses) */
  project?: ProjectResponse;
}

export interface CreateTaskRequest {
  /** Task title (required, 1-500 characters) */
  title: string;

  /** Optional detailed task description */
  description?: string;

  /** Assigned user ID (optional) */
  assignee_id?: string;

  /** Task priority (1-4, defaults to 3) */
  priority?: TaskPriority;

  /** Task status (defaults to 'todo') */
  status?: TaskStatus;

  /** Optional completion deadline */
  deadline?: Date;
}

export interface UpdateTaskRequest {
  /** Updated task title */
  title?: string;

  /** Updated task description */
  description?: string;

  /** Updated assignee */
  assignee_id?: string | null;

  /** Updated priority */
  priority?: TaskPriority;

  /** Updated status */
  status?: TaskStatus;

  /** Updated deadline */
  deadline?: Date | null;
}

export interface TaskListResponse {
  /** Array of tasks */
  tasks: TaskResponse[];

  /** Total count of tasks */
  total: number;

  /** Current page (for pagination) */
  page?: number;

  /** Items per page (for pagination) */
  limit?: number;
}

export interface TaskFilters {
  /** Filter by status */
  status?: TaskStatus;

  /** Filter by priority */
  priority?: TaskPriority;

  /** Filter by assignee */
  assignee_id?: string;

  /** Filter by deadline range */
  deadline_before?: Date;
  deadline_after?: Date;
}

/**
 * Database row representation (matches PostgreSQL schema exactly)
 */
export interface TaskRow {
  id: string;
  title: string;
  description: string | null;
  project_id: string;
  assignee_id: string | null;
  priority: number;
  status: string;
  deadline: Date | null;
  created_at: Date;
  updated_at: Date;
  parent_count: number;
  has_unfinished_dependencies: boolean;
}

/**
 * Converts a database row to a Task interface
 */
export function taskFromRow(row: TaskRow): Task {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    project_id: row.project_id,
    assignee_id: row.assignee_id,
    priority: row.priority as TaskPriority,
    status: row.status as TaskStatus,
    deadline: row.deadline,
    created_at: row.created_at,
    updated_at: row.updated_at,
    parent_count: row.parent_count,
    has_unfinished_dependencies: row.has_unfinished_dependencies,
  };
}

/**
 * Converts a Task to a TaskResponse
 */
export function taskToResponse(task: Task): TaskResponse {
  return {
    id: task.id,
    title: task.title,
    description: task.description,
    project_id: task.project_id,
    assignee_id: task.assignee_id,
    priority: task.priority,
    status: task.status,
    deadline: task.deadline,
    created_at: task.created_at,
    updated_at: task.updated_at,
    parent_count: task.parent_count,
    has_unfinished_dependencies: task.has_unfinished_dependencies,
  };
}

/**
 * Priority and status constants for validation and display
 */
export const TASK_PRIORITIES = {
  LOW: 1,
  MEDIUM: 2,
  HIGH: 3,
  URGENT: 4,
} as const;

export const TASK_STATUSES = {
  TODO: 'todo',
  IN_PROGRESS: 'in_progress',
  DONE: 'done',
  CANCELLED: 'cancelled',
} as const;

/**
 * Priority labels for display
 */
export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  1: 'Low',
  2: 'Medium',
  3: 'High',
  4: 'Urgent',
} as const;

/**
 * Status labels for display
 */
export const STATUS_LABELS: Record<TaskStatus, string> = {
  todo: 'To Do',
  in_progress: 'In Progress',
  done: 'Done',
  cancelled: 'Cancelled',
} as const;

/**
 * Task statistics for dashboard/analytics
 */
export interface TaskStats {
  /** Total number of tasks */
  total_tasks: number;

  /** Tasks by status */
  tasks_by_status: Record<TaskStatus, number>;

  /** Tasks by priority */
  tasks_by_priority: Record<TaskPriority, number>;

  /** Overdue tasks */
  overdue_tasks: number;

  /** Tasks due today */
  due_today: number;

  /** Tasks due this week */
  due_this_week: number;
}

/**
 * Task dependency relationship
 * Represents a parent-child relationship between tasks
 */
export interface TaskDependency {
  /** UUID primary key */
  id: string;

  /** Child task ID (task that depends on parent) */
  child_task_id: string;

  /** Parent task ID (task that child depends on) */
  parent_task_id: string;

  /** When the dependency was created */
  created_at: Date;
}

/**
 * Database row representation for task_dependencies table
 */
export interface TaskDependencyRow {
  id: string;
  child_task_id: string;
  parent_task_id: string;
  created_at: Date;
}

/**
 * Request to create a dependency relationship
 */
export interface CreateDependencyRequest {
  /** Parent task ID (task that child will depend on) */
  parent_task_id: string;
}

/**
 * Response containing dependency information for a task
 */
export interface TaskDependenciesResponse {
  /** Array of parent tasks (tasks this task depends on) */
  parents: Array<{
    id: string;
    title: string;
    status: TaskStatus;
    priority: TaskPriority;
  }>;

  /** Array of child tasks (tasks that depend on this task) */
  children: Array<{
    id: string;
    title: string;
    status: TaskStatus;
    priority: TaskPriority;
  }>;
}

/**
 * Converts a database row to a TaskDependency interface
 */
export function taskDependencyFromRow(row: TaskDependencyRow): TaskDependency {
  return {
    id: row.id,
    child_task_id: row.child_task_id,
    parent_task_id: row.parent_task_id,
    created_at: row.created_at,
  };
}

/**
 * Actionable task response with inherited priority and dependency counts
 */
export interface ActionableTaskResponse extends TaskResponse {
  /** Inherited priority calculated from ancestor priorities */
  inheritedPriority: number;

  /** Total number of parent dependencies */
  parentCount: number;

  /** Number of completed parent dependencies */
  completedParents: number;
}

/**
 * Response for actionable task list with pagination
 */
export interface ActionableTaskListResponse extends TaskListResponse {
  /** Whether more pages exist */
  hasMore: boolean;

  /** Tasks with inherited priority information */
  tasks: ActionableTaskResponse[];
}

/**
 * Response for single task actionable check
 */
export interface TaskActionableResponse {
  /** Whether the task is actionable */
  isActionable: boolean;

  /** Task details */
  task: TaskResponse;

  /** Total number of parent dependencies */
  parentCount: number;

  /** Number of completed parent dependencies */
  completedParents: number;
}

/**
 * Event types for task status changes and dependency updates
 */
export enum EventType {
  TASK_STATUS_CHANGED = 'TASK_STATUS_CHANGED',
  DEPENDENCY_STATUS_UPDATED = 'DEPENDENCY_STATUS_UPDATED',
  TASK_BECAME_ACTIONABLE = 'TASK_BECAME_ACTIONABLE',
  TASK_BECAME_NON_ACTIONABLE = 'TASK_BECAME_NON_ACTIONABLE',
}

/**
 * Base event data structure
 */
export interface BaseEventData {
  taskId: string;
  projectId: string;
  userId: string;
  timestamp: string;
  data: Record<string, any>;
}

/**
 * Task status changed event data
 */
export interface TaskStatusChangeEventData extends BaseEventData {
  data: {
    oldStatus: TaskStatus;
    newStatus: TaskStatus;
  };
}

/**
 * Dependency status updated event data
 */
export interface DependencyStatusUpdateEventData extends BaseEventData {
  data: {
    parentTaskId: string;
    parentTaskStatus: TaskStatus;
    hasUnfinishedDependencies: boolean;
  };
}

/**
 * Task actionable change event data
 */
export interface TaskActionableChangeEventData extends BaseEventData {
  data: {
    parentTaskId: string;
    parentTaskStatus: TaskStatus;
  };
}

/**
 * Union type for all event data
 */
export type EventData =
  | TaskStatusChangeEventData
  | DependencyStatusUpdateEventData
  | TaskActionableChangeEventData;
