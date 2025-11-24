/**
 * Task routes for ToDoLo
 *
 * Defines all task-related endpoints with proper middleware and authentication.
 */

import express from 'express';
import {
  getProjectTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  updateTaskStatus,
  assignTask,
  getAssignedTasks,
  getOverdueTasks,
  getTaskStats
} from '../controllers/task.controller.js';
import {
  getTaskDependencies,
  createDependency,
  deleteDependency,
  getTaskChildren,
  getTaskAncestors
} from '../controllers/dependency.controller.js';
import { getTaskActionable } from '../controllers/focus-mode.controller.js';
import { authenticateToken } from '../middleware/auth.middleware.js';

const router = express.Router();

// All task routes require authentication
router.use(authenticateToken);

/**
 * Get tasks assigned to the authenticated user
 *
 * GET /api/tasks/assigned
 *
 * Query parameters:
 * - status: TaskStatus (optional filter)
 */
router.get('/assigned', getAssignedTasks);

/**
 * Get overdue tasks for the authenticated user
 *
 * GET /api/tasks/overdue
 */
router.get('/overdue', getOverdueTasks);

/**
 * Get all dependencies for a task
 *
 * GET /api/tasks/:taskId/dependencies
 */
router.get('/:taskId/dependencies', getTaskDependencies);

/**
 * Create a dependency relationship
 *
 * POST /api/tasks/:taskId/dependencies
 */
router.post('/:taskId/dependencies', createDependency);

/**
 * Delete a dependency relationship
 *
 * DELETE /api/tasks/:taskId/dependencies/:parentId
 */
router.delete('/:taskId/dependencies/:parentId', deleteDependency);

/**
 * Get all child tasks that depend on a task
 *
 * GET /api/tasks/:taskId/children
 */
router.get('/:taskId/children', getTaskChildren);

/**
 * Get all ancestor tasks recursively
 *
 * GET /api/tasks/:taskId/ancestors
 */
router.get('/:taskId/ancestors', getTaskAncestors);

/**
 * Check if a task is actionable (Focus Mode)
 *
 * GET /api/tasks/:taskId/actionable
 */
router.get('/:taskId/actionable', getTaskActionable);

/**
 * Get task by ID
 *
 * GET /api/tasks/:id
 */
router.get('/:id', getTaskById);

/**
 * Update task by ID
 *
 * PUT /api/tasks/:id
 */
router.put('/:id', updateTask);

/**
 * Delete task by ID
 *
 * DELETE /api/tasks/:id
 */
router.delete('/:id', deleteTask);

/**
 * Update task status by ID
 *
 * PUT /api/tasks/:id/status
 */
router.put('/:id/status', updateTaskStatus);

/**
 * Assign/unassign task by ID
 *
 * PUT /api/tasks/:id/assign
 */
router.put('/:id/assign', assignTask);

// Project-specific task routes

/**
 * Get all tasks for a project
 *
 * GET /api/projects/:projectId/tasks
 *
 * Query parameters:
 * - status: TaskStatus (optional filter)
 * - priority: TaskPriority (optional filter)
 * - assignee_id: string (optional filter)
 * - page: number (default: 1)
 * - limit: number (default: 20)
 */
router.get('/projects/:projectId/tasks', getProjectTasks);

/**
 * Create a new task in a project
 *
 * POST /api/projects/:projectId/tasks
 */
router.post('/projects/:projectId/tasks', createTask);

/**
 * Get task statistics for a project
 *
 * GET /api/projects/:projectId/tasks/stats
 */
router.get('/projects/:projectId/tasks/stats', getTaskStats);

export default router;
