/**
 * Project service for ToDoLo
 *
 * Handles project CRUD operations with proper authorization.
 * Ensures users can only access their own projects.
 */

import databaseConfig from '../config/database.js';
import {
  Project,
  ProjectResponse,
  CreateProjectRequest,
  UpdateProjectRequest,
  ProjectListResponse,
  ProjectStats,
  projectFromRow,
  projectToResponse
} from '../types/project.types.js';

/**
 * Project service class for CRUD operations
 */
export class ProjectService {
  /**
   * Get all projects for a user
   *
   * @param userId - User ID (UUID)
   * @param includeArchived - Whether to include archived projects (default: false)
   * @returns Promise resolving to user's projects
   */
  async getUserProjects(userId: string, includeArchived: boolean = false): Promise<ProjectResponse[]> {
    let query = 'SELECT * FROM projects WHERE owner_id = $1';
    const params: any[] = [userId];

    if (!includeArchived) {
      query += ' AND is_archived = false';
    }

    query += ' ORDER BY created_at DESC';

    const result = await databaseConfig.query(query, params);
    const projects = result.rows.map(projectFromRow);

    return projects.map(projectToResponse);
  }

  /**
   * Get paginated projects for a user
   *
   * @param userId - User ID (UUID)
   * @param page - Page number (1-based)
   * @param limit - Items per page
   * @param includeArchived - Whether to include archived projects
   * @returns Promise resolving to paginated project list
   */
  async getUserProjectsPaginated(
    userId: string,
    page: number = 1,
    limit: number = 20,
    includeArchived: boolean = false
  ): Promise<ProjectListResponse> {
    const offset = (page - 1) * limit;

    let query = 'SELECT * FROM projects WHERE owner_id = $1';
    const params: any[] = [userId];
    let paramIndex = 2;

    if (!includeArchived) {
      query += ` AND is_archived = $${paramIndex}`;
      params.push(false);
      paramIndex++;
    }

    query += ` ORDER BY created_at DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
    params.push(limit, offset);

    const result = await databaseConfig.query(query, params);
    const projects = result.rows.map(projectFromRow);

    // Get total count
    let countQuery = 'SELECT COUNT(*) as count FROM projects WHERE owner_id = $1';
    const countParams: any[] = [userId];

    if (!includeArchived) {
      countQuery += ' AND is_archived = false';
    }

    const countResult = await databaseConfig.query(countQuery, countParams);
    const total = parseInt(countResult.rows[0].count, 10);

    return {
      projects: projects.map(projectToResponse),
      total,
      page,
      limit,
    };
  }

  /**
   * Get project by ID with ownership validation
   *
   * @param projectId - Project ID (UUID)
   * @param userId - User ID for authorization (must be project owner)
   * @returns Promise resolving to project or null if not found/unauthorized
   */
  async getProjectById(projectId: string, userId: string): Promise<ProjectResponse | null> {
    const query = 'SELECT * FROM projects WHERE id = $1 AND owner_id = $2';
    const result = await databaseConfig.query(query, [projectId, userId]);

    if (result.rows.length === 0) {
      return null;
    }

    const project = projectFromRow(result.rows[0]);
    return projectToResponse(project);
  }

  /**
   * Create a new project
   *
   * @param userId - Owner user ID (UUID)
   * @param projectData - Project creation data
   * @returns Promise resolving to created project
   */
  async createProject(userId: string, projectData: CreateProjectRequest): Promise<ProjectResponse> {
    const query = `
      INSERT INTO projects (name, description, owner_id)
      VALUES ($1, $2, $3)
      RETURNING *
    `;

    const values = [
      projectData.name,
      projectData.description || null,
      userId,
    ];

    const result = await databaseConfig.query(query, values);

    if (result.rows.length === 0) {
      throw new Error('Failed to create project');
    }

    const project = projectFromRow(result.rows[0]);
    return projectToResponse(project);
  }

  /**
   * Update an existing project
   *
   * @param projectId - Project ID (UUID)
   * @param userId - User ID for authorization (must be project owner)
   * @param updateData - Project update data
   * @returns Promise resolving to updated project or null if not found/unauthorized
   */
  async updateProject(
    projectId: string,
    userId: string,
    updateData: UpdateProjectRequest
  ): Promise<ProjectResponse | null> {
    // First check if project exists and user owns it
    const existingProject = await this.getProjectById(projectId, userId);
    if (!existingProject) {
      return null;
    }

    // Build dynamic update query
    const updates: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    if (updateData.name !== undefined) {
      updates.push(`name = $${paramIndex}`);
      values.push(updateData.name);
      paramIndex++;
    }

    if (updateData.description !== undefined) {
      updates.push(`description = $${paramIndex}`);
      values.push(updateData.description);
      paramIndex++;
    }

    if (updateData.is_archived !== undefined) {
      updates.push(`is_archived = $${paramIndex}`);
      values.push(updateData.is_archived);
      paramIndex++;
    }

    if (updates.length === 0) {
      // No updates provided, return existing project
      return existingProject;
    }

    // Always update the updated_at timestamp
    updates.push(`updated_at = NOW()`);

    const query = `
      UPDATE projects
      SET ${updates.join(', ')}
      WHERE id = $${paramIndex} AND owner_id = $${paramIndex + 1}
      RETURNING *
    `;

    values.push(projectId, userId);

    const result = await databaseConfig.query(query, values);

    if (result.rows.length === 0) {
      return null; // Project not found or not owned by user
    }

    const updatedProject = projectFromRow(result.rows[0]);
    return projectToResponse(updatedProject);
  }

  /**
   * Delete/archive a project
   *
   * @param projectId - Project ID (UUID)
   * @param userId - User ID for authorization (must be project owner)
   * @param softDelete - If true, archive instead of hard delete (default: false)
   * @returns Promise resolving to true if deleted/archived, false if not found/unauthorized
   */
  async deleteProject(
    projectId: string,
    userId: string,
    softDelete: boolean = false
  ): Promise<boolean> {
    if (softDelete) {
      // Archive the project instead of deleting
      const result = await this.updateProject(projectId, userId, { is_archived: true });
      return result !== null;
    } else {
      // Hard delete the project
      const query = 'DELETE FROM projects WHERE id = $1 AND owner_id = $2';
      const result = await databaseConfig.query(query, [projectId, userId]);

      return result.rowCount !== null && result.rowCount > 0;
    }
  }

  /**
   * Archive/unarchive a project
   *
   * @param projectId - Project ID (UUID)
   * @param userId - User ID for authorization (must be project owner)
   * @param archived - Archive status (true to archive, false to unarchive)
   * @returns Promise resolving to updated project or null if not found/unauthorized
   */
  async setProjectArchived(
    projectId: string,
    userId: string,
    archived: boolean
  ): Promise<ProjectResponse | null> {
    return this.updateProject(projectId, userId, { is_archived: archived });
  }

  /**
   * Check if user owns a project
   *
   * @param projectId - Project ID (UUID)
   * @param userId - User ID (UUID)
   * @returns Promise resolving to true if user owns the project
   */
  async userOwnsProject(projectId: string, userId: string): Promise<boolean> {
    const query = 'SELECT 1 FROM projects WHERE id = $1 AND owner_id = $2 LIMIT 1';
    const result = await databaseConfig.query(query, [projectId, userId]);

    return result.rows.length > 0;
  }

  /**
   * Get project statistics for a user
   *
   * @param userId - User ID (UUID)
   * @returns Promise resolving to project statistics
   */
  async getProjectStats(userId: string): Promise<ProjectStats> {
    const query = `
      SELECT
        COUNT(*) as total_projects,
        COUNT(CASE WHEN is_archived = false THEN 1 END) as active_projects,
        COUNT(CASE WHEN is_archived = true THEN 1 END) as archived_projects
      FROM projects
      WHERE owner_id = $1
    `;

    const result = await databaseConfig.query(query, [userId]);
    const stats = result.rows[0];

    return {
      total_projects: parseInt(stats.total_projects, 10),
      active_projects: parseInt(stats.active_projects, 10),
      archived_projects: parseInt(stats.archived_projects, 10),
      total_tasks: 0, // Will be populated by task service
      completed_tasks: 0, // Will be populated by task service
    };
  }

  /**
   * Check if project exists
   *
   * @param projectId - Project ID (UUID)
   * @returns Promise resolving to true if project exists
   */
  async projectExists(projectId: string): Promise<boolean> {
    const query = 'SELECT 1 FROM projects WHERE id = $1 LIMIT 1';
    const result = await databaseConfig.query(query, [projectId]);

    return result.rows.length > 0;
  }

  /**
   * Get project name by ID (for validation and display)
   *
   * @param projectId - Project ID (UUID)
   * @returns Promise resolving to project name or null if not found
   */
  async getProjectName(projectId: string): Promise<string | null> {
    const query = 'SELECT name FROM projects WHERE id = $1';
    const result = await databaseConfig.query(query, [projectId]);

    return result.rows.length > 0 ? result.rows[0].name : null;
  }
}

// Export singleton instance
export const projectService = new ProjectService();
