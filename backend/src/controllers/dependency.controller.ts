/**
 * Dependency controller for ToDoLo
 *
 * Handles HTTP requests and responses for dependency endpoints.
 * Delegates business logic to the dependency service layer.
 */

import { Request, Response } from 'express';
import { dependencyService } from '../services/dependency.service.js';
import {
  TaskDependenciesResponse,
  CreateDependencyRequest,
  TaskListResponse,
  TaskResponse
} from '../types/task.types.js';
import {
  GenericResponse,
  SuccessResponse,
  ErrorResponse,
  ValidationErrorResponse
} from '../types/auth.types.js';

/**
 * Get all dependencies for a task
 *
 * GET /api/tasks/:taskId/dependencies
 */
export async function getTaskDependencies(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.user!.id!;
    const taskId = req.params.taskId!;

    if (!taskId) {
      return sendValidationError(res, [
        { field: 'taskId', message: 'Task ID is required' },
      ]);
    }

    const dependencies = await dependencyService.getTaskDependencies(taskId, userId);

    const response: GenericResponse<TaskDependenciesResponse> = {
      message: 'Task dependencies retrieved successfully',
      data: dependencies,
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(response);
  } catch (error) {
    handleDependencyError(error, res);
  }
}

/**
 * Create a new dependency relationship
 *
 * POST /api/tasks/:taskId/dependencies
 */
export async function createDependency(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.user!.id!;
    const childTaskId = req.params.taskId!;
    const dependencyData: CreateDependencyRequest = req.body;

    if (!childTaskId) {
      return sendValidationError(res, [
        { field: 'taskId', message: 'Task ID is required' },
      ]);
    }

    if (!dependencyData.parent_task_id) {
      return sendValidationError(res, [
        { field: 'parent_task_id', message: 'Parent task ID is required' },
      ]);
    }

    // Validate UUID format
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(childTaskId)) {
      return sendValidationError(res, [
        { field: 'taskId', message: 'Invalid task ID format' },
      ]);
    }

    if (!uuidRegex.test(dependencyData.parent_task_id)) {
      return sendValidationError(res, [
        { field: 'parent_task_id', message: 'Invalid parent task ID format' },
      ]);
    }

    const dependency = await dependencyService.createDependency(
      childTaskId,
      dependencyData.parent_task_id,
      userId
    );

    const response: GenericResponse<typeof dependency> = {
      message: 'Dependency created successfully',
      data: dependency,
      timestamp: new Date().toISOString(),
    };

    res.status(201).json(response);
  } catch (error) {
    handleDependencyError(error, res);
  }
}

/**
 * Delete a dependency relationship
 *
 * DELETE /api/tasks/:taskId/dependencies/:parentId
 */
export async function deleteDependency(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.user!.id!;
    const childTaskId = req.params.taskId!;
    const parentTaskId = req.params.parentId!;

    if (!childTaskId) {
      return sendValidationError(res, [
        { field: 'taskId', message: 'Task ID is required' },
      ]);
    }

    if (!parentTaskId) {
      return sendValidationError(res, [
        { field: 'parentId', message: 'Parent task ID is required' },
      ]);
    }

    // Validate UUID format
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(childTaskId)) {
      return sendValidationError(res, [
        { field: 'taskId', message: 'Invalid task ID format' },
      ]);
    }

    if (!uuidRegex.test(parentTaskId)) {
      return sendValidationError(res, [
        { field: 'parentId', message: 'Invalid parent task ID format' },
      ]);
    }

    const deleted = await dependencyService.deleteDependency(
      childTaskId,
      parentTaskId,
      userId
    );

    if (!deleted) {
      return sendError(res, 'Dependency not found', 404);
    }

    const response: SuccessResponse = {
      message: 'Dependency deleted successfully',
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(response);
  } catch (error) {
    handleDependencyError(error, res);
  }
}

/**
 * Get all child tasks that depend on a task
 *
 * GET /api/tasks/:taskId/children
 */
export async function getTaskChildren(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.user!.id!;
    const taskId = req.params.taskId!;

    if (!taskId) {
      return sendValidationError(res, [
        { field: 'taskId', message: 'Task ID is required' },
      ]);
    }

    const children = await dependencyService.getTaskChildren(taskId, userId);

    const result: TaskListResponse = {
      tasks: children,
      total: children.length,
      page: 1,
      limit: children.length,
    };

    res.status(200).json(result);
  } catch (error) {
    handleDependencyError(error, res);
  }
}

/**
 * Get all ancestor tasks recursively
 *
 * GET /api/tasks/:taskId/ancestors
 */
export async function getTaskAncestors(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.user!.id!;
    const taskId = req.params.taskId!;

    if (!taskId) {
      return sendValidationError(res, [
        { field: 'taskId', message: 'Task ID is required' },
      ]);
    }

    const ancestors = await dependencyService.getTaskAncestors(taskId, userId);

    const result: TaskListResponse = {
      tasks: ancestors,
      total: ancestors.length,
      page: 1,
      limit: ancestors.length,
    };

    res.status(200).json(result);
  } catch (error) {
    handleDependencyError(error, res);
  }
}

/**
 * Handle dependency-related errors consistently
 */
function handleDependencyError(error: unknown, res: Response): void {
  console.error('Dependency controller error:', error);

  if (error instanceof Error) {
    const message = error.message;

    // Handle specific error types
    if (message.includes('not found') || message.includes('access denied')) {
      return sendError(res, 'Task not found or access denied', 404);
    }

    if (message.includes('same project')) {
      return sendError(res, 'Tasks must be in the same project', 400);
    }

    if (message.includes('Circular dependency') || message.includes('circular')) {
      return sendError(res, message, 409);
    }

    if (message.includes('Maximum dependency depth') || message.includes('maximum depth')) {
      return sendError(res, message, 400);
    }

    if (message.includes('already exists') || message.includes('duplicate')) {
      return sendError(res, 'Dependency already exists', 409);
    }

    if (message.includes('cannot depend on itself') || message.includes('self-reference')) {
      return sendError(res, 'Task cannot depend on itself', 400);
    }

    if (message.includes('Unauthorized') || message.includes('authorization')) {
      return sendError(res, 'Access denied', 403);
    }

    if (message.includes('Validation failed') || message.includes('Invalid')) {
      return sendError(res, 'Invalid input data', 400);
    }

    // Generic server error for other cases
    return sendError(res, 'Dependency operation failed', 500);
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

