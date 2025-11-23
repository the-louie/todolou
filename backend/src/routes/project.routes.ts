/**
 * Project routes for ToDoLo
 *
 * Defines all project-related endpoints with proper middleware and authentication.
 */

import express from 'express';
import {
  getUserProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
  archiveProject,
  unarchiveProject,
  getProjectStats
} from '../controllers/project.controller.js';
import { authenticateToken } from '../middleware/auth.middleware.js';

const router = express.Router();

// All project routes require authentication
router.use(authenticateToken);

/**
 * Get all projects for the authenticated user
 *
 * GET /api/projects
 *
 * Query parameters:
 * - includeArchived: boolean (default: false)
 * - page: number (default: 1)
 * - limit: number (default: 20)
 */
router.get('/', getUserProjects);

/**
 * Get project statistics for the authenticated user
 *
 * GET /api/projects/stats
 */
router.get('/stats', getProjectStats);

/**
 * Create a new project
 *
 * POST /api/projects
 */
router.post('/', createProject);

/**
 * Get project by ID
 *
 * GET /api/projects/:id
 */
router.get('/:id', getProjectById);

/**
 * Update project by ID
 *
 * PUT /api/projects/:id
 */
router.put('/:id', updateProject);

/**
 * Delete project by ID
 *
 * DELETE /api/projects/:id
 *
 * Query parameters:
 * - softDelete: boolean (default: true) - Archive instead of hard delete
 */
router.delete('/:id', deleteProject);

/**
 * Archive project by ID
 *
 * PUT /api/projects/:id/archive
 */
router.put('/:id/archive', archiveProject);

/**
 * Unarchive project by ID
 *
 * PUT /api/projects/:id/unarchive
 */
router.put('/:id/unarchive', unarchiveProject);

export default router;
