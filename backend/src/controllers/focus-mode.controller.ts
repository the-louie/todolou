/**
 * Focus Mode controller for ToDoLo
 *
 * Handles HTTP requests and responses for Focus Mode endpoints.
 * Delegates business logic to the focus mode service layer.
 */

import { Request, Response } from 'express';
import { focusModeService } from '../services/focus-mode.service.js';
import {
  ActionableTaskListResponse,
  TaskActionableResponse
} from '../types/task.types.js';
import {
  GenericResponse,
  ErrorResponse,
  ValidationErrorResponse
} from '../types/auth.types.js';

/**
 * Check if a single task is actionable
 *
 * GET /api/tasks/:taskId/actionable
 */
export async function getTaskActionable(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.user!.id!;
    const taskId = req.params.taskId!;

    if (!taskId) {
      return sendValidationError(res, [
        { field: 'taskId', message: 'Task ID is required' },
      ]);
    }

    // Validate UUID format
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(taskId)) {
      return sendValidationError(res, [
        { field: 'taskId', message: 'Invalid task ID format' },
      ]);
    }

    const result = await focusModeService.isTaskActionable(taskId, userId);

    const response: GenericResponse<TaskActionableResponse> = {
      message: 'Task actionable status retrieved successfully',
      data: result,
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(response);
  } catch (error) {
    handleFocusModeError(error, res);
  }
}

/**
 * Get all actionable tasks for a project
 *
 * GET /api/projects/:projectId/actionable-tasks
 */
export async function getProjectActionableTasks(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.user!.id!;
    const projectId = req.params.projectId!;

    if (!projectId) {
      return sendValidationError(res, [
        { field: 'projectId', message: 'Project ID is required' },
      ]);
    }

    // Validate UUID format
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(projectId)) {
      return sendValidationError(res, [
        { field: 'projectId', message: 'Invalid project ID format' },
      ]);
    }

    // Parse pagination parameters
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;

    // Validate pagination
    if (page < 1) {
      return sendValidationError(res, [
        { field: 'page', message: 'Page must be greater than 0' },
      ]);
    }

    if (limit < 1 || limit > 100) {
      return sendValidationError(res, [
        { field: 'limit', message: 'Limit must be between 1 and 100' },
      ]);
    }

    const result = await focusModeService.getActionableTasksForProject(
      projectId,
      userId,
      page,
      limit
    );

    const response: GenericResponse<ActionableTaskListResponse> = {
      message: 'Actionable tasks retrieved successfully',
      data: result,
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(response);
  } catch (error) {
    handleFocusModeError(error, res);
  }
}

/**
 * Handle Focus Mode-related errors consistently
 */
function handleFocusModeError(error: unknown, res: Response): void {
  console.error('Focus Mode controller error:', error);

  if (error instanceof Error) {
    const message = error.message;

    // Handle specific error types
    if (message.includes('not found') || message.includes('access denied')) {
      return sendError(res, 'Task or project not found or access denied', 404);
    }

    if (message.includes('Unauthorized') || message.includes('authorization')) {
      return sendError(res, 'Access denied', 403);
    }

    if (message.includes('Validation failed') || message.includes('Invalid')) {
      return sendError(res, 'Invalid input data', 400);
    }

    // Generic server error for other cases
    return sendError(res, 'Focus Mode operation failed', 500);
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
    case 500:
    default:
      return 'InternalServerError';
  }
}

