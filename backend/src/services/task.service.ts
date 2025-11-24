/**
 * Task service for ToDoLo
 *
 * Handles task CRUD operations with proper authorization.
 * Ensures users can only access tasks in their own projects.
 */

import databaseConfig from '../config/database.js';
import { projectService } from './project.service.js';
import { dependencyStatusService } from './dependency-status.service.js';
import {
  Task,
  TaskResponse,
  CreateTaskRequest,
  UpdateTaskRequest,
  TaskListResponse,
  TaskFilters,
  TaskStats,
  TaskPriority,
  TaskStatus,
  taskFromRow,
  taskToResponse,
  TASK_PRIORITIES,
  TASK_STATUSES
} from '../types/task.types.js';

/**
 * Task service class for CRUD operations
 */
export class TaskService {
  /**
   * Get all tasks for a project
   *
   * @param projectId - Project ID (UUID)
   * @param userId - User ID for authorization (must own the project)
   * @param filters - Optional filters for tasks
   * @returns Promise resolving to project's tasks
   */
  async getProjectTasks(
    projectId: string,
    userId: string,
    filters?: TaskFilters
  ): Promise<TaskResponse[]> {
    // First verify user owns the project
    const ownsProject = await projectService.userOwnsProject(projectId, userId);
    if (!ownsProject) {
      throw new Error('Unauthorized: Project not found or access denied');
    }

    let query = 'SELECT * FROM tasks WHERE project_id = $1';
    const params: any[] = [projectId];
    let paramIndex = 2;

    // Apply filters
    if (filters) {
      if (filters.status) {
        query += ` AND status = $${paramIndex}`;
        params.push(filters.status);
        paramIndex++;
      }

      if (filters.priority) {
        query += ` AND priority = $${paramIndex}`;
        params.push(filters.priority);
        paramIndex++;
      }

      if (filters.assignee_id) {
        query += ` AND assignee_id = $${paramIndex}`;
        params.push(filters.assignee_id);
        paramIndex++;
      }

      if (filters.deadline_before) {
        query += ` AND deadline <= $${paramIndex}`;
        params.push(filters.deadline_before);
        paramIndex++;
      }

      if (filters.deadline_after) {
        query += ` AND deadline >= $${paramIndex}`;
        params.push(filters.deadline_after);
        paramIndex++;
      }
    }

    query += ' ORDER BY priority DESC, created_at DESC';

    const result = await databaseConfig.query(query, params);
    const tasks = result.rows.map(taskFromRow);

    return tasks.map(taskToResponse);
  }

  /**
   * Get paginated tasks for a project
   *
   * @param projectId - Project ID (UUID)
   * @param userId - User ID for authorization
   * @param page - Page number (1-based)
   * @param limit - Items per page
   * @param filters - Optional filters
   * @returns Promise resolving to paginated task list
   */
  async getProjectTasksPaginated(
    projectId: string,
    userId: string,
    page: number = 1,
    limit: number = 20,
    filters?: TaskFilters
  ): Promise<TaskListResponse> {
    // First verify user owns the project
    const ownsProject = await projectService.userOwnsProject(projectId, userId);
    if (!ownsProject) {
      throw new Error('Unauthorized: Project not found or access denied');
    }

    const offset = (page - 1) * limit;

    let query = 'SELECT * FROM tasks WHERE project_id = $1';
    const params: any[] = [projectId];
    let paramIndex = 2;

    // Apply filters
    if (filters) {
      if (filters.status) {
        query += ` AND status = $${paramIndex}`;
        params.push(filters.status);
        paramIndex++;
      }

      if (filters.priority) {
        query += ` AND priority = $${paramIndex}`;
        params.push(filters.priority);
        paramIndex++;
      }

      if (filters.assignee_id) {
        query += ` AND assignee_id = $${paramIndex}`;
        params.push(filters.assignee_id);
        paramIndex++;
      }

      if (filters.deadline_before) {
        query += ` AND deadline <= $${paramIndex}`;
        params.push(filters.deadline_before);
        paramIndex++;
      }

      if (filters.deadline_after) {
        query += ` AND deadline >= $${paramIndex}`;
        params.push(filters.deadline_after);
        paramIndex++;
      }
    }

    query += ` ORDER BY priority DESC, created_at DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
    params.push(limit, offset);

    const result = await databaseConfig.query(query, params);
    const tasks = result.rows.map(taskFromRow);

    // Get total count
    let countQuery = 'SELECT COUNT(*) as count FROM tasks WHERE project_id = $1';
    const countParams: any[] = [projectId];
    let countParamIndex = 2;

    if (filters) {
      if (filters.status) {
        countQuery += ` AND status = $${countParamIndex}`;
        countParams.push(filters.status);
        countParamIndex++;
      }

      if (filters.priority) {
        countQuery += ` AND priority = $${countParamIndex}`;
        countParams.push(filters.priority);
        countParamIndex++;
      }

      if (filters.assignee_id) {
        countQuery += ` AND assignee_id = $${countParamIndex}`;
        countParams.push(filters.assignee_id);
        countParamIndex++;
      }

      if (filters.deadline_before) {
        countQuery += ` AND deadline <= $${countParamIndex}`;
        countParams.push(filters.deadline_before);
        countParamIndex++;
      }

      if (filters.deadline_after) {
        countQuery += ` AND deadline >= $${countParamIndex}`;
        countParams.push(filters.deadline_after);
        countParamIndex++;
      }
    }

    const countResult = await databaseConfig.query(countQuery, countParams);
    const total = parseInt(countResult.rows[0].count, 10);

    return {
      tasks: tasks.map(taskToResponse),
      total,
      page,
      limit,
    };
  }

  /**
   * Get task by ID with project ownership validation
   *
   * @param taskId - Task ID (UUID)
   * @param userId - User ID for authorization (must own the project)
   * @returns Promise resolving to task or null if not found/unauthorized
   */
  async getTaskById(taskId: string, userId: string): Promise<TaskResponse | null> {
    const query = `
      SELECT t.* FROM tasks t
      JOIN projects p ON t.project_id = p.id
      WHERE t.id = $1 AND p.owner_id = $2
    `;

    const result = await databaseConfig.query(query, [taskId, userId]);

    if (result.rows.length === 0) {
      return null;
    }

    const task = taskFromRow(result.rows[0]);
    return taskToResponse(task);
  }

  /**
   * Create a new task in a project
   *
   * @param projectId - Project ID (UUID)
   * @param userId - User ID for authorization (must own the project)
   * @param taskData - Task creation data
   * @returns Promise resolving to created task
   */
  async createTask(
    projectId: string,
    userId: string,
    taskData: CreateTaskRequest
  ): Promise<TaskResponse> {
    // Verify user owns the project
    const ownsProject = await projectService.userOwnsProject(projectId, userId);
    if (!ownsProject) {
      throw new Error('Unauthorized: Project not found or access denied');
    }

    const query = `
      INSERT INTO tasks (title, description, project_id, assignee_id, priority, status, deadline)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `;

    const values = [
      taskData.title,
      taskData.description || null,
      projectId,
      taskData.assignee_id || null,
      taskData.priority || TASK_PRIORITIES.HIGH,
      taskData.status || TASK_STATUSES.TODO,
      taskData.deadline || null,
    ];

    const result = await databaseConfig.query(query, values);

    if (result.rows.length === 0) {
      throw new Error('Failed to create task');
    }

    const task = taskFromRow(result.rows[0]);
    return taskToResponse(task);
  }

  /**
   * Update an existing task
   *
   * @param taskId - Task ID (UUID)
   * @param userId - User ID for authorization (must own the project)
   * @param updateData - Task update data
   * @returns Promise resolving to updated task or null if not found/unauthorized
   */
  async updateTask(
    taskId: string,
    userId: string,
    updateData: UpdateTaskRequest
  ): Promise<TaskResponse | null> {
    // First check if task exists and user owns the project
    const existingTask = await this.getTaskById(taskId, userId);
    if (!existingTask) {
      return null;
    }

    // Build dynamic update query
    const updates: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    if (updateData.title !== undefined) {
      updates.push(`title = $${paramIndex}`);
      values.push(updateData.title);
      paramIndex++;
    }

    if (updateData.description !== undefined) {
      updates.push(`description = $${paramIndex}`);
      values.push(updateData.description);
      paramIndex++;
    }

    if (updateData.assignee_id !== undefined) {
      updates.push(`assignee_id = $${paramIndex}`);
      values.push(updateData.assignee_id);
      paramIndex++;
    }

    if (updateData.priority !== undefined) {
      updates.push(`priority = $${paramIndex}`);
      values.push(updateData.priority);
      paramIndex++;
    }

    if (updateData.status !== undefined) {
      updates.push(`status = $${paramIndex}`);
      values.push(updateData.status);
      paramIndex++;
    }

    if (updateData.deadline !== undefined) {
      updates.push(`deadline = $${paramIndex}`);
      values.push(updateData.deadline);
      paramIndex++;
    }

    if (updates.length === 0) {
      // No updates provided, return existing task
      return existingTask;
    }

    // Always update the updated_at timestamp
    updates.push(`updated_at = NOW()`);

    const query = `
      UPDATE tasks
      SET ${updates.join(', ')}
      WHERE id = $${paramIndex}
      RETURNING *
    `;

    values.push(taskId);

    const result = await databaseConfig.query(query, values);

    if (result.rows.length === 0) {
      return null;
    }

    const updatedTask = taskFromRow(result.rows[0]);
    return taskToResponse(updatedTask);
  }

  /**
   * Delete a task
   *
   * @param taskId - Task ID (UUID)
   * @param userId - User ID for authorization (must own the project)
   * @returns Promise resolving to true if deleted, false if not found/unauthorized
   */
  async deleteTask(taskId: string, userId: string): Promise<boolean> {
    // First check if task exists and user owns the project
    const existingTask = await this.getTaskById(taskId, userId);
    if (!existingTask) {
      return false;
    }

    const query = `
      DELETE FROM tasks t
      USING projects p
      WHERE t.id = $1 AND t.project_id = p.id AND p.owner_id = $2
    `;

    const result = await databaseConfig.query(query, [taskId, userId]);

    return result.rowCount !== null && result.rowCount > 0;
  }

  /**
   * Update task status
   *
   * @param taskId - Task ID (UUID)
   * @param userId - User ID for authorization
   * @param status - New task status
   * @returns Promise resolving to updated task or null if not found/unauthorized
   */
  async updateTaskStatus(
    taskId: string,
    userId: string,
    status: TaskStatus
  ): Promise<TaskResponse | null> {
    // Get current task to check old status
    const existingTask = await this.getTaskById(taskId, userId);
    if (!existingTask) {
      return null;
    }

    const oldStatus = existingTask.status;
    const projectId = existingTask.project_id;

    // If status hasn't changed, no need to update
    if (oldStatus === status) {
      return existingTask;
    }

    // Update task status and handle dependency changes in transaction
    return await databaseConfig.transaction(async (client) => {
      // Update task status using client for transaction
      const updateQuery = `
        UPDATE tasks
        SET status = $1, updated_at = NOW()
        WHERE id = $2
        RETURNING *
      `;

      const result = await client.query(updateQuery, [status, taskId]);

      if (result.rows.length === 0) {
        throw new Error('Failed to update task status');
      }

      const updatedTask = taskFromRow(result.rows[0]);
      const taskResponse = taskToResponse(updatedTask);

      // Handle dependency status changes
      await dependencyStatusService.handleTaskStatusChange(
        client,
        taskId,
        oldStatus,
        status,
        projectId,
        userId
      );

      return taskResponse;
    });
  }

  /**
   * Assign task to user
   *
   * @param taskId - Task ID (UUID)
   * @param userId - User ID for authorization
   * @param assigneeId - User to assign task to (null to unassign)
   * @returns Promise resolving to updated task or null if not found/unauthorized
   */
  async assignTask(
    taskId: string,
    userId: string,
    assigneeId: string | null
  ): Promise<TaskResponse | null> {
    return this.updateTask(taskId, userId, { assignee_id: assigneeId });
  }

  /**
   * Get task statistics for a project
   *
   * @param projectId - Project ID (UUID)
   * @param userId - User ID for authorization
   * @returns Promise resolving to task statistics
   */
  async getTaskStats(projectId: string, userId: string): Promise<TaskStats> {
    // Verify user owns the project
    const ownsProject = await projectService.userOwnsProject(projectId, userId);
    if (!ownsProject) {
      throw new Error('Unauthorized: Project not found or access denied');
    }

    const query = `
      SELECT
        COUNT(*) as total_tasks,
        COUNT(CASE WHEN status = 'todo' THEN 1 END) as todo_tasks,
        COUNT(CASE WHEN status = 'in_progress' THEN 1 END) as in_progress_tasks,
        COUNT(CASE WHEN status = 'done' THEN 1 END) as done_tasks,
        COUNT(CASE WHEN status = 'cancelled' THEN 1 END) as cancelled_tasks,
        COUNT(CASE WHEN priority = 1 THEN 1 END) as low_priority_tasks,
        COUNT(CASE WHEN priority = 2 THEN 1 END) as medium_priority_tasks,
        COUNT(CASE WHEN priority = 3 THEN 1 END) as high_priority_tasks,
        COUNT(CASE WHEN priority = 4 THEN 1 END) as urgent_priority_tasks,
        COUNT(CASE WHEN deadline < NOW() AND status != 'done' AND status != 'cancelled' THEN 1 END) as overdue_tasks,
        COUNT(CASE WHEN DATE(deadline) = CURRENT_DATE AND status != 'done' AND status != 'cancelled' THEN 1 END) as due_today,
        COUNT(CASE WHEN deadline >= NOW() AND deadline <= (NOW() + INTERVAL '7 days') AND status != 'done' AND status != 'cancelled' THEN 1 END) as due_this_week
      FROM tasks
      WHERE project_id = $1
    `;

    const result = await databaseConfig.query(query, [projectId]);
    const stats = result.rows[0];

    return {
      total_tasks: parseInt(stats.total_tasks, 10),
      tasks_by_status: {
        todo: parseInt(stats.todo_tasks, 10),
        in_progress: parseInt(stats.in_progress_tasks, 10),
        done: parseInt(stats.done_tasks, 10),
        cancelled: parseInt(stats.cancelled_tasks, 10),
      },
      tasks_by_priority: {
        1: parseInt(stats.low_priority_tasks, 10),
        2: parseInt(stats.medium_priority_tasks, 10),
        3: parseInt(stats.high_priority_tasks, 10),
        4: parseInt(stats.urgent_priority_tasks, 10),
      },
      overdue_tasks: parseInt(stats.overdue_tasks, 10),
      due_today: parseInt(stats.due_today, 10),
      due_this_week: parseInt(stats.due_this_week, 10),
    };
  }

  /**
   * Check if task exists
   *
   * @param taskId - Task ID (UUID)
   * @returns Promise resolving to true if task exists
   */
  async taskExists(taskId: string): Promise<boolean> {
    const query = 'SELECT 1 FROM tasks WHERE id = $1 LIMIT 1';
    const result = await databaseConfig.query(query, [taskId]);

    return result.rows.length > 0;
  }

  /**
   * Get tasks assigned to a user across all their projects
   *
   * @param userId - User ID (UUID)
   * @param status - Optional status filter
   * @returns Promise resolving to user's assigned tasks
   */
  async getUserAssignedTasks(userId: string, status?: TaskStatus): Promise<TaskResponse[]> {
    let query = `
      SELECT t.* FROM tasks t
      JOIN projects p ON t.project_id = p.id
      WHERE t.assignee_id = $1 AND p.owner_id = $1
    `;

    const params: any[] = [userId];

    if (status) {
      query += ' AND t.status = $2';
      params.push(status);
    }

    query += ' ORDER BY t.priority DESC, t.deadline ASC NULLS LAST';

    const result = await databaseConfig.query(query, params);
    const tasks = result.rows.map(taskFromRow);

    return tasks.map(taskToResponse);
  }

  /**
   * Get overdue tasks for a user
   *
   * @param userId - User ID (UUID)
   * @returns Promise resolving to overdue tasks
   */
  async getOverdueTasks(userId: string): Promise<TaskResponse[]> {
    const query = `
      SELECT t.* FROM tasks t
      JOIN projects p ON t.project_id = p.id
      WHERE p.owner_id = $1
        AND t.deadline < NOW()
        AND t.status NOT IN ('done', 'cancelled')
      ORDER BY t.deadline ASC
    `;

    const result = await databaseConfig.query(query, [userId]);
    const tasks = result.rows.map(taskFromRow);

    return tasks.map(taskToResponse);
  }
}

// Export singleton instance
export const taskService = new TaskService();
