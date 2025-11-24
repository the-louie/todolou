/**
 * Dependency service for ToDoLo
 *
 * Handles task dependency relationship operations with proper authorization.
 * Ensures users can only access dependencies in their own projects.
 * Maintains computed columns (parent_count, has_unfinished_dependencies).
 */

import databaseConfig from '../config/database.js';
import { projectService } from './project.service.js';
import { taskService } from './task.service.js';
import {
  TaskDependency,
  TaskDependencyRow,
  TaskDependenciesResponse,
  CreateDependencyRequest,
  TaskResponse,
  TaskStatus,
  taskDependencyFromRow,
  taskFromRow,
  taskToResponse
} from '../types/task.types.js';
import { PoolClient } from 'pg';

const MAX_DEPTH = 16;

/**
 * Dependency service class for CRUD operations
 */
export class DependencyService {
  /**
   * Get all dependencies for a task (both parents and children)
   *
   * @param taskId - Task ID (UUID)
   * @param userId - User ID for authorization (must own the project)
   * @returns Promise resolving to task dependencies
   */
  async getTaskDependencies(
    taskId: string,
    userId: string
  ): Promise<TaskDependenciesResponse> {
    // Verify user has access to the task
    const task = await taskService.getTaskById(taskId, userId);
    if (!task) {
      throw new Error('Task not found or access denied');
    }

    // Get parent tasks (tasks this task depends on)
    const parentsQuery = `
      SELECT t.id, t.title, t.status, t.priority
      FROM tasks t
      JOIN task_dependencies td ON t.id = td.parent_task_id
      WHERE td.child_task_id = $1
      ORDER BY t.priority DESC, t.created_at ASC
    `;

    const parentsResult = await databaseConfig.query(parentsQuery, [taskId]);
    const parents = parentsResult.rows.map((row: any) => ({
      id: row.id,
      title: row.title,
      status: row.status as TaskStatus,
      priority: row.priority as number,
    }));

    // Get child tasks (tasks that depend on this task)
    const childrenQuery = `
      SELECT t.id, t.title, t.status, t.priority
      FROM tasks t
      JOIN task_dependencies td ON t.id = td.child_task_id
      WHERE td.parent_task_id = $1
      ORDER BY t.priority DESC, t.created_at ASC
    `;

    const childrenResult = await databaseConfig.query(childrenQuery, [taskId]);
    const children = childrenResult.rows.map((row: any) => ({
      id: row.id,
      title: row.title,
      status: row.status as TaskStatus,
      priority: row.priority as number,
    }));

    return { parents, children };
  }

  /**
   * Get all child tasks that depend on a task
   *
   * @param taskId - Task ID (UUID)
   * @param userId - User ID for authorization
   * @returns Promise resolving to child tasks
   */
  async getTaskChildren(taskId: string, userId: string): Promise<TaskResponse[]> {
    // Verify user has access to the task
    const task = await taskService.getTaskById(taskId, userId);
    if (!task) {
      throw new Error('Task not found or access denied');
    }

    const query = `
      SELECT t.*
      FROM tasks t
      JOIN task_dependencies td ON t.id = td.child_task_id
      WHERE td.parent_task_id = $1
      ORDER BY t.priority DESC, t.created_at ASC
    `;

    const result = await databaseConfig.query(query, [taskId]);
    const tasks = result.rows.map(taskFromRow);

    return tasks.map(taskToResponse);
  }

  /**
   * Get all ancestor tasks recursively (up to 16 levels)
   *
   * @param taskId - Task ID (UUID)
   * @param userId - User ID for authorization
   * @returns Promise resolving to ancestor tasks
   */
  async getTaskAncestors(taskId: string, userId: string): Promise<TaskResponse[]> {
    // Verify user has access to the task
    const task = await taskService.getTaskById(taskId, userId);
    if (!task) {
      throw new Error('Task not found or access denied');
    }

    // Use recursive CTE to find all ancestors
    const query = `
      WITH RECURSIVE ancestors AS (
        -- Base case: direct parents
        SELECT
          t.id,
          t.title,
          t.description,
          t.project_id,
          t.assignee_id,
          t.priority,
          t.status,
          t.deadline,
          t.parent_count,
          t.has_unfinished_dependencies,
          t.created_at,
          t.updated_at,
          1 as depth
        FROM tasks t
        JOIN task_dependencies td ON t.id = td.parent_task_id
        WHERE td.child_task_id = $1

        UNION

        -- Recursive case: parents of parents
        SELECT
          t.id,
          t.title,
          t.description,
          t.project_id,
          t.assignee_id,
          t.priority,
          t.status,
          t.deadline,
          t.parent_count,
          t.has_unfinished_dependencies,
          t.created_at,
          t.updated_at,
          a.depth + 1 as depth
        FROM tasks t
        JOIN task_dependencies td ON t.id = td.parent_task_id
        JOIN ancestors a ON td.child_task_id = a.id
        WHERE a.depth < $2
      )
      SELECT DISTINCT * FROM ancestors
      ORDER BY depth ASC, priority DESC
    `;

    const result = await databaseConfig.query(query, [taskId, MAX_DEPTH]);
    const tasks = result.rows.map(taskFromRow);

    return tasks.map(taskToResponse);
  }

  /**
   * Validate that both tasks exist and belong to the same project
   *
   * @param childTaskId - Child task ID
   * @param parentTaskId - Parent task ID
   * @param userId - User ID for authorization
   * @returns Promise resolving to project ID if valid
   */
  private async validateTasksInSameProject(
    childTaskId: string,
    parentTaskId: string,
    userId: string
  ): Promise<string> {
    // Get both tasks and verify user has access
    const childTask = await taskService.getTaskById(childTaskId, userId);
    const parentTask = await taskService.getTaskById(parentTaskId, userId);

    if (!childTask) {
      throw new Error('Child task not found or access denied');
    }

    if (!parentTask) {
      throw new Error('Parent task not found or access denied');
    }

    // Verify both tasks are in the same project
    if (childTask.project_id !== parentTask.project_id) {
      throw new Error('Tasks must be in the same project');
    }

    return childTask.project_id;
  }

  /**
   * Check if adding a dependency would create a circular dependency
   *
   * @param childTaskId - Child task ID
   * @param parentTaskId - Parent task ID
   * @returns Promise resolving to true if circular dependency would be created
   */
  private async checkCircularDependency(
    childTaskId: string,
    parentTaskId: string
  ): Promise<{ isCircular: boolean; cyclePath?: string[] }> {
    // Check if parent has child as a descendant (would create cycle: child -> parent -> ... -> child)
    // We're adding: child -> parent
    // Cycle exists if: parent -> ... -> child (parent depends on child through some path)
    const query = `
      WITH RECURSIVE descendants AS (
        -- Base case: direct children of parent task
        SELECT
          td.child_task_id as descendant_id,
          ARRAY[$1::text, td.child_task_id::text] as path,
          1 as depth
        FROM task_dependencies td
        WHERE td.parent_task_id = $1

        UNION

        -- Recursive case: children of children
        SELECT
          td.child_task_id as descendant_id,
          d.path || td.child_task_id::text,
          d.depth + 1 as depth
        FROM task_dependencies td
        JOIN descendants d ON td.parent_task_id = d.descendant_id
        WHERE d.depth < $2 AND NOT (td.child_task_id::text = ANY(d.path))
      )
      SELECT path FROM descendants
      WHERE descendant_id::text = $3
      LIMIT 1
    `;

    const result = await databaseConfig.query(query, [parentTaskId, MAX_DEPTH, childTaskId]);

    if (result.rows.length > 0) {
      const cyclePath = result.rows[0].path;
      return { isCircular: true, cyclePath };
    }

    return { isCircular: false };
  }

  /**
   * Check if adding dependency would exceed maximum depth
   *
   * @param childTaskId - Child task ID
   * @param parentTaskId - Parent task ID
   * @returns Promise resolving to true if max depth would be exceeded
   */
  private async checkMaxDepth(
    childTaskId: string,
    parentTaskId: string
  ): Promise<boolean> {
    // Get maximum depth of parent task (how many ancestors it has)
    const parentDepthQuery = `
      WITH RECURSIVE ancestors AS (
        SELECT
          td.parent_task_id as ancestor_id,
          1 as depth
        FROM task_dependencies td
        WHERE td.child_task_id = $1

        UNION

        SELECT
          td.parent_task_id as ancestor_id,
          a.depth + 1 as depth
        FROM task_dependencies td
        JOIN ancestors a ON td.child_task_id = a.ancestor_id
        WHERE a.depth < $2
      )
      SELECT MAX(depth) as max_depth FROM ancestors
    `;

    const parentDepthResult = await databaseConfig.query(parentDepthQuery, [parentTaskId, MAX_DEPTH]);
    const parentDepth = parentDepthResult.rows[0]?.max_depth || 0;

    // After adding dependency, child's depth would be parentDepth + 1
    // (child depends on parent, which has parentDepth ancestors)
    const newChildDepth = parentDepth + 1;

    return newChildDepth > MAX_DEPTH;
  }

  /**
   * Update dependency counters for a task
   *
   * @param client - Database client (for transactions)
   * @param taskId - Task ID to update
   */
  private async updateDependencyCounters(client: PoolClient, taskId: string): Promise<void> {
    // Update parent_count
    const countQuery = `
      UPDATE tasks
      SET parent_count = (
        SELECT COUNT(*) FROM task_dependencies WHERE child_task_id = $1
      )
      WHERE id = $1
    `;
    await client.query(countQuery, [taskId]);

    // Update has_unfinished_dependencies
    const unfinishedQuery = `
      UPDATE tasks
      SET has_unfinished_dependencies = (
        SELECT EXISTS(
          SELECT 1
          FROM task_dependencies td
          JOIN tasks t ON td.parent_task_id = t.id
          WHERE td.child_task_id = $1
          AND t.status != 'done'
        )
      )
      WHERE id = $1
    `;
    await client.query(unfinishedQuery, [taskId]);
  }

  /**
   * Recalculate dependency status for all affected tasks
   *
   * @param client - Database client (for transactions)
   * @param taskId - Task ID whose status change affects dependencies
   */
  private async recalculateDependencyStatus(
    client: PoolClient,
    taskId: string
  ): Promise<void> {
    // Update has_unfinished_dependencies for all child tasks
    const updateChildrenQuery = `
      UPDATE tasks
      SET has_unfinished_dependencies = (
        SELECT EXISTS(
          SELECT 1
          FROM task_dependencies td
          JOIN tasks t ON td.parent_task_id = t.id
          WHERE td.child_task_id = tasks.id
          AND t.status != 'done'
        )
      )
      WHERE id IN (
        SELECT DISTINCT child_task_id
        FROM task_dependencies
        WHERE parent_task_id = $1
      )
    `;
    await client.query(updateChildrenQuery, [taskId]);
  }

  /**
   * Create a new dependency relationship
   *
   * @param childTaskId - Child task ID (task that will depend on parent)
   * @param parentTaskId - Parent task ID (task that child depends on)
   * @param userId - User ID for authorization
   * @returns Promise resolving to created dependency
   */
  async createDependency(
    childTaskId: string,
    parentTaskId: string,
    userId: string
  ): Promise<TaskDependency> {
    // Prevent self-reference
    if (childTaskId === parentTaskId) {
      throw new Error('Task cannot depend on itself');
    }

    // Validate tasks exist and are in same project
    await this.validateTasksInSameProject(childTaskId, parentTaskId, userId);

    // Check for circular dependency
    const circularCheck = await this.checkCircularDependency(childTaskId, parentTaskId);
    if (circularCheck.isCircular) {
      const cyclePath = circularCheck.cyclePath || [];
      // Complete the cycle: parent -> ... -> child -> parent
      const fullCycle = [...cyclePath, childTaskId, parentTaskId];
      throw new Error(
        `Circular dependency detected. Cycle path: ${fullCycle.join(' -> ')}`
      );
    }

    // Check maximum depth
    const exceedsMaxDepth = await this.checkMaxDepth(childTaskId, parentTaskId);
    if (exceedsMaxDepth) {
      throw new Error(`Maximum dependency depth of ${MAX_DEPTH} levels would be exceeded`);
    }

    // Create dependency in transaction
    return await databaseConfig.transaction(async (client: PoolClient) => {
      // Check if dependency already exists
      const existingQuery = `
        SELECT id FROM task_dependencies
        WHERE child_task_id = $1 AND parent_task_id = $2
      `;
      const existingResult = await client.query(existingQuery, [childTaskId, parentTaskId]);

      if (existingResult.rows.length > 0) {
        throw new Error('Dependency already exists');
      }

      // Insert dependency
      const insertQuery = `
        INSERT INTO task_dependencies (child_task_id, parent_task_id)
        VALUES ($1, $2)
        RETURNING *
      `;
      const insertResult = await client.query(insertQuery, [childTaskId, parentTaskId]);

      if (insertResult.rows.length === 0) {
        throw new Error('Failed to create dependency');
      }

      const dependency = taskDependencyFromRow(insertResult.rows[0]);

      // Update dependency counters for child task
      await this.updateDependencyCounters(client, childTaskId);

      return dependency;
    });
  }

  /**
   * Delete a dependency relationship
   *
   * @param childTaskId - Child task ID
   * @param parentTaskId - Parent task ID
   * @param userId - User ID for authorization
   * @returns Promise resolving to true if deleted
   */
  async deleteDependency(
    childTaskId: string,
    parentTaskId: string,
    userId: string
  ): Promise<boolean> {
    // Validate tasks exist and user has access
    await this.validateTasksInSameProject(childTaskId, parentTaskId, userId);

    // Delete dependency in transaction
    return await databaseConfig.transaction(async (client: PoolClient) => {
      // Check if dependency exists
      const checkQuery = `
        SELECT id FROM task_dependencies
        WHERE child_task_id = $1 AND parent_task_id = $2
      `;
      const checkResult = await client.query(checkQuery, [childTaskId, parentTaskId]);

      if (checkResult.rows.length === 0) {
        return false;
      }

      // Delete dependency
      const deleteQuery = `
        DELETE FROM task_dependencies
        WHERE child_task_id = $1 AND parent_task_id = $2
      `;
      await client.query(deleteQuery, [childTaskId, parentTaskId]);

      // Update dependency counters for child task
      await this.updateDependencyCounters(client, childTaskId);

      return true;
    });
  }
}

// Singleton instance
export const dependencyService = new DependencyService();

