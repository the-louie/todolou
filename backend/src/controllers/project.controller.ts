/**
 * Project controller for ToDoLo
 *
 * Handles HTTP requests and responses for project endpoints.
 * Delegates business logic to the project service layer.
 */

import { Request, Response } from 'express';
import { projectService } from '../services/project.service.js';
import {
  CreateProjectRequest,
  UpdateProjectRequest,
  ProjectListResponse,
  ProjectResponse
} from '../types/project.types.js';
import {
  GenericResponse,
  SuccessResponse,
  ErrorResponse,
  ValidationErrorResponse
} from '../types/auth.types.js';
import { ProjectValidator } from '../utils/validation.js';

/**
 * Get all projects for the authenticated user
 *
 * GET /api/projects
 */
export async function getUserProjects(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.user!.id!;
    const includeArchived = req.query.includeArchived === 'true';
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;

    let result: ProjectListResponse;

    if (page > 1 || limit !== 20) {
      // Use paginated version
      result = await projectService.getUserProjectsPaginated(userId, page, limit, includeArchived);
    } else {
      // Use simple version for better performance
      const projects = await projectService.getUserProjects(userId, includeArchived);
      result = {
        projects,
        total: projects.length,
        page: 1,
        limit: projects.length,
      };
    }

    res.status(200).json(result);
  } catch (error) {
    handleProjectError(error, res);
  }
}

/**
 * Get project by ID
 *
 * GET /api/projects/:id
 */
export async function getProjectById(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.user!.id!;
    const projectId = req.params.id!;

    const project = await projectService.getProjectById(projectId, userId);

    if (!project) {
      return sendError(res, 'Project not found', 404);
    }

    res.status(200).json(project);
  } catch (error) {
    handleProjectError(error, res);
  }
}

/**
 * Create a new project
 *
 * POST /api/projects
 */
export async function createProject(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.user!.id!;
    const projectData: CreateProjectRequest = req.body;

    // Validate input
    if (!projectData.name) {
      return sendValidationError(res, [
        { field: 'name', message: 'Project name is required' },
      ]);
    }

    const validationErrors = ProjectValidator.validateProject(projectData.name, projectData.description);
    if (validationErrors.length > 0) {
      return sendValidationError(res, validationErrors);
    }

    // Create project
    const project = await projectService.createProject(userId, projectData);

    const response: GenericResponse<ProjectResponse> = {
      message: 'Project created successfully',
      data: project,
      timestamp: new Date().toISOString(),
    };

    res.status(201).json(response);
  } catch (error) {
    handleProjectError(error, res);
  }
}

/**
 * Update an existing project
 *
 * PUT /api/projects/:id
 */
export async function updateProject(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.user!.id!;
    const projectId = req.params.id!;
    const updateData: UpdateProjectRequest = req.body;

    // Validate input if name is being updated
    if (updateData.name !== undefined) {
      const validationErrors = ProjectValidator.validateProjectName(updateData.name);
      if (validationErrors.length > 0) {
        return sendValidationError(res, validationErrors);
      }
    }

    // Update project
    const project = await projectService.updateProject(projectId, userId, updateData);

    if (!project) {
      return sendError(res, 'Project not found or access denied', 404);
    }

    const response: GenericResponse<ProjectResponse> = {
      message: 'Project updated successfully',
      data: project,
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(response);
  } catch (error) {
    handleProjectError(error, res);
  }
}

/**
 * Delete/archive a project
 *
 * DELETE /api/projects/:id
 */
export async function deleteProject(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.user!.id!;
    const projectId = req.params.id!;
    const softDelete = req.query.softDelete !== 'false'; // Default to true

    const deleted = await projectService.deleteProject(projectId, userId, softDelete);

    if (!deleted) {
      return sendError(res, 'Project not found or access denied', 404);
    }

    const action = softDelete ? 'archived' : 'deleted';
    const response: SuccessResponse = {
      message: `Project ${action} successfully`,
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(response);
  } catch (error) {
    handleProjectError(error, res);
  }
}

/**
 * Archive a project
 *
 * PUT /api/projects/:id/archive
 */
export async function archiveProject(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.user!.id!;
    const projectId = req.params.id!;

    const project = await projectService.setProjectArchived(projectId, userId, true);

    if (!project) {
      return sendError(res, 'Project not found or access denied', 404);
    }

    const response: GenericResponse<ProjectResponse> = {
      message: 'Project archived successfully',
      data: project,
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(response);
  } catch (error) {
    handleProjectError(error, res);
  }
}

/**
 * Unarchive a project
 *
 * PUT /api/projects/:id/unarchive
 */
export async function unarchiveProject(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.user!.id!;
    const projectId = req.params.id!;

    const project = await projectService.setProjectArchived(projectId, userId, false);

    if (!project) {
      return sendError(res, 'Project not found or access denied', 404);
    }

    const response: GenericResponse<ProjectResponse> = {
      message: 'Project unarchived successfully',
      data: project,
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(response);
  } catch (error) {
    handleProjectError(error, res);
  }
}

/**
 * Get project statistics for the user
 *
 * GET /api/projects/stats
 */
export async function getProjectStats(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.user!.id!;

    const stats = await projectService.getProjectStats(userId);

    res.status(200).json({
      message: 'Project statistics retrieved successfully',
      data: stats,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    handleProjectError(error, res);
  }
}

/**
 * Handle project-related errors consistently
 */
function handleProjectError(error: unknown, res: Response): void {
  console.error('Project controller error:', error);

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
      return sendError(res, 'Project not found', 404);
    }

    // Generic server error for other cases
    return sendError(res, 'Project operation failed', 500);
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
