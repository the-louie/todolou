/**
 * Task controller for ToDoLo
 *
 * Handles HTTP requests and responses for task endpoints.
 * Delegates business logic to the task service layer.
 */

import { Request, Response } from 'express';
import { taskService } from '../services/task.service.js';
import { projectService } from '../services/project.service.js';
import {
  CreateTaskRequest,
  UpdateTaskRequest,
  TaskListResponse,
  TaskStatus,
  TaskPriority,
  TaskResponse
} from '../types/task.types.js';
import {
  GenericResponse,
  SuccessResponse,
  ErrorResponse,
  ValidationErrorResponse
} from '../types/auth.types.js';
import { TaskValidator } from '../utils/validation.js';

/**
 * Get all tasks for a project
 *
 * GET /api/projects/:projectId/tasks
 */
export async function getProjectTasks(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.user!.id!;
    const projectId = req.params.projectId!;

    // Verify user owns the project
    const ownsProject = await projectService.userOwnsProject(projectId, userId);
    if (!ownsProject) {
      return sendError(res, 'Project not found or access denied', 404);
    }

    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;

    // Parse filters
    const filters: any = {};
    if (req.query.status) {
      filters.status = req.query.status as TaskStatus;
    }
    if (req.query.priority) {
      filters.priority = parseInt(req.query.priority as string) as TaskPriority;
    }
    if (req.query.assignee_id) {
      filters.assignee_id = req.query.assignee_id as string;
    }

    let result: TaskListResponse;

    if (page > 1 || limit !== 20 || Object.keys(filters).length > 0) {
      // Use paginated/filtered version
      result = await taskService.getProjectTasksPaginated(projectId, userId, page, limit, filters);
    } else {
      // Use simple version for better performance
      const tasks = await taskService.getProjectTasks(projectId, userId, filters);
      result = {
        tasks,
        total: tasks.length,
        page: 1,
        limit: tasks.length,
      };
    }

    res.status(200).json(result);
  } catch (error) {
    handleTaskError(error, res);
  }
}

/**
 * Get task by ID
 *
 * GET /api/tasks/:id
 */
export async function getTaskById(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.user!.id!;
    const taskId = req.params.id!;

    const task = await taskService.getTaskById(taskId, userId);

    if (!task) {
      return sendError(res, 'Task not found or access denied', 404);
    }

    res.status(200).json(task);
  } catch (error) {
    handleTaskError(error, res);
  }
}

/**
 * Create a new task in a project
 *
 * POST /api/projects/:projectId/tasks
 */
export async function createTask(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.user!.id!;
    const projectId = req.params.projectId!;
    const taskData: CreateTaskRequest = req.body;

    // Validate input
    if (!taskData.title) {
      return sendValidationError(res, [
        { field: 'title', message: 'Task title is required' },
      ]);
    }

    const validationErrors = TaskValidator.validateTask(
      taskData.title,
      taskData.description,
      taskData.priority,
      taskData.status,
      taskData.deadline
    );
    if (validationErrors.length > 0) {
      return sendValidationError(res, validationErrors);
    }

    // Create task
    const task = await taskService.createTask(projectId, userId, taskData);

    const response: GenericResponse<TaskResponse> = {
      message: 'Task created successfully',
      data: task,
      timestamp: new Date().toISOString(),
    };

    res.status(201).json(response);
  } catch (error) {
    handleTaskError(error, res);
  }
}

/**
 * Update an existing task
 *
 * PUT /api/tasks/:id
 */
export async function updateTask(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.user!.id!;
    const taskId = req.params.id!;
    const updateData: UpdateTaskRequest = req.body;

    // Validate input
    if (updateData.title !== undefined) {
      const titleErrors = TaskValidator.validateTaskTitle(updateData.title);
      if (titleErrors.length > 0) {
        return sendValidationError(res, titleErrors);
      }
    }

    if (updateData.priority !== undefined) {
      const priorityErrors = TaskValidator.validateTaskPriority(updateData.priority);
      if (priorityErrors.length > 0) {
        return sendValidationError(res, priorityErrors);
      }
    }

    if (updateData.status !== undefined) {
      const statusErrors = TaskValidator.validateTaskStatus(updateData.status);
      if (statusErrors.length > 0) {
        return sendValidationError(res, statusErrors);
      }
    }

    if (updateData.deadline !== undefined && updateData.deadline !== null) {
      const deadlineErrors = TaskValidator.validateDeadline(updateData.deadline);
      if (deadlineErrors.length > 0) {
        return sendValidationError(res, deadlineErrors);
      }
    }

    // Update task
    const task = await taskService.updateTask(taskId, userId, updateData);

    if (!task) {
      return sendError(res, 'Task not found or access denied', 404);
    }

    const response: GenericResponse<TaskResponse> = {
      message: 'Task updated successfully',
      data: task,
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(response);
  } catch (error) {
    handleTaskError(error, res);
  }
}

/**
 * Delete a task
 *
 * DELETE /api/tasks/:id
 */
export async function deleteTask(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.user!.id!;
    const taskId = req.params.id!;

    const deleted = await taskService.deleteTask(taskId, userId);

    if (!deleted) {
      return sendError(res, 'Task not found or access denied', 404);
    }

    const response: SuccessResponse = {
      message: 'Task deleted successfully',
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(response);
  } catch (error) {
    handleTaskError(error, res);
  }
}

/**
 * Update task status
 *
 * PUT /api/tasks/:id/status
 */
export async function updateTaskStatus(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.user!.id!;
    const taskId = req.params.id!;
    const { status } = req.body;

    // Validate status
    if (!status) {
      return sendValidationError(res, [
        { field: 'status', message: 'Status is required' },
      ]);
    }

    const statusErrors = TaskValidator.validateTaskStatus(status);
    if (statusErrors.length > 0) {
      return sendValidationError(res, statusErrors);
    }

    // Update task status
    const task = await taskService.updateTaskStatus(taskId, userId, status as TaskStatus);

    if (!task) {
      return sendError(res, 'Task not found or access denied', 404);
    }

    const response: GenericResponse<TaskResponse> = {
      message: 'Task status updated successfully',
      data: task,
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(response);
  } catch (error) {
    handleTaskError(error, res);
  }
}

/**
 * Assign task to user
 *
 * PUT /api/tasks/:id/assign
 */
export async function assignTask(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.user!.id!;
    const taskId = req.params.id!;
    const { assignee_id } = req.body;

    // assignee_id can be null (unassign) or a valid user ID
    if (assignee_id !== null && assignee_id !== undefined && typeof assignee_id !== 'string') {
      return sendValidationError(res, [
        { field: 'assignee_id', message: 'Assignee ID must be a string or null' },
      ]);
    }

    // Assign task
    const task = await taskService.assignTask(taskId, userId, assignee_id);

    if (!task) {
      return sendError(res, 'Task not found or access denied', 404);
    }

    const action = assignee_id ? 'assigned' : 'unassigned';
    const response: GenericResponse<TaskResponse> = {
      message: `Task ${action} successfully`,
      data: task,
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(response);
  } catch (error) {
    handleTaskError(error, res);
  }
}

/**
 * Get tasks assigned to current user
 *
 * GET /api/tasks/assigned
 */
export async function getAssignedTasks(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.user!.id!;
    const status = req.query.status as TaskStatus;

    const tasks = await taskService.getUserAssignedTasks(userId, status);

    const result: TaskListResponse = {
      tasks,
      total: tasks.length,
      page: 1,
      limit: tasks.length,
    };

    res.status(200).json(result);
  } catch (error) {
    handleTaskError(error, res);
  }
}

/**
 * Get overdue tasks for current user
 *
 * GET /api/tasks/overdue
 */
export async function getOverdueTasks(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.user!.id!;

    const tasks = await taskService.getOverdueTasks(userId);

    const result: TaskListResponse = {
      tasks,
      total: tasks.length,
      page: 1,
      limit: tasks.length,
    };

    res.status(200).json(result);
  } catch (error) {
    handleTaskError(error, res);
  }
}

/**
 * Get task statistics for a project
 *
 * GET /api/projects/:projectId/tasks/stats
 */
export async function getTaskStats(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.user!.id!;
    const projectId = req.params.projectId!;

    const stats = await taskService.getTaskStats(projectId, userId);

    res.status(200).json({
      message: 'Task statistics retrieved successfully',
      data: stats,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    handleTaskError(error, res);
  }
}

/**
 * Handle task-related errors consistently
 */
function handleTaskError(error: unknown, res: Response): void {
  console.error('Task controller error:', error);

  if (error instanceof Error) {
    const message = error.message;

    // Handle specific error types
    if (message.includes('Validation failed')) {
      return sendError(res, 'Invalid input data', 400);
    }

    if (message.includes('Unauthorized')) {
      return sendError(res, 'Access denied', 403);
    }

    if (message.includes('not found')) {
      return sendError(res, 'Task or project not found', 404);
    }

    // Generic server error for other cases
    return sendError(res, 'Task operation failed', 500);
  }

  // Unknown error type
  return sendError(res, 'Internal server error', 500);
}

/**
 * Send validation error response
 */
function sendValidationError(res: Response, errors: Array<{ field: string; message: string }>): void {
  const errorResponse: ValidationErrorResponse = {
    error: 'ValidationError',
    message: 'Input validation failed',
    timestamp: new Date().toISOString(),
    errors,
  };

  res.status(400).json(errorResponse);
}

/**
 * Send generic error response
 */
function sendError(res: Response, message: string, statusCode: number = 500): void {
  const errorResponse: ErrorResponse = {
    error: getErrorType(statusCode),
    message,
    timestamp: new Date().toISOString(),
  };

  res.status(statusCode).json(errorResponse);
}

/**
 * Get error type based on HTTP status code
 */
function getErrorType(statusCode: number): string {
  switch (statusCode) {
    case 400:
      return 'BadRequest';
    case 401:
      return 'Unauthorized';
    case 403:
      return 'Forbidden';
    case 404:
      return 'NotFound';
    case 409:
      return 'Conflict';
    case 500:
    default:
      return 'InternalServerError';
  }
}
