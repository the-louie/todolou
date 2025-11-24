/**
 * Focus Mode service for ToDoLo
 *
 * Handles Focus Mode logic for identifying actionable tasks and calculating priority inheritance.
 * Focus Mode shows only tasks that can be worked on right now (all dependencies completed).
 */

import databaseConfig from '../config/database.js';
import { projectService } from './project.service.js';
import { taskService } from './task.service.js';
import {
  TaskResponse,
  TaskListResponse,
  ActionableTaskListResponse,
  ActionableTaskResponse,
  taskFromRow,
  taskToResponse,
  TaskStatus,
  TaskPriority
} from '../types/task.types.js';

const MAX_DEPTH = 16;
const PRIORITY_INHERITANCE_CONSTANT = 1.0;

/**
 * Focus Mode service class
 */
export class FocusModeService {
  /**
   * Check if a single task is actionable
   *
   * @param taskId - Task ID (UUID)
   * @param userId - User ID for authorization
   * @returns Promise resolving to actionable status and task details
   */
  async isTaskActionable(taskId: string, userId: string): Promise<{
    isActionable: boolean;
    task: TaskResponse;
    parentCount: number;
    completedParents: number;
  }> {
    // Verify user has access to the task
    const task = await taskService.getTaskById(taskId, userId);
    if (!task) {
      throw new Error('Task not found or access denied');
    }

    // Get dependency counts
    const counts = await this.getDependencyCounts(taskId);

    // Check if actionable
    const isActionable = this.checkActionableStatus(task, counts.completedParents, counts.totalParents);

    return {
      isActionable,
      task,
      parentCount: counts.totalParents,
      completedParents: counts.completedParents,
    };
  }

  /**
   * Get all actionable tasks for a project with pagination
   *
   * @param projectId - Project ID (UUID)
   * @param userId - User ID for authorization
   * @param page - Page number (1-based)
   * @param limit - Items per page
   * @returns Promise resolving to paginated actionable tasks
   */
  async getActionableTasksForProject(
    projectId: string,
    userId: string,
    page: number = 1,
    limit: number = 20
  ): Promise<ActionableTaskListResponse> {
    // Verify user owns the project
    const ownsProject = await projectService.userOwnsProject(projectId, userId);
    if (!ownsProject) {
      throw new Error('Unauthorized: Project not found or access denied');
    }

    // Validate pagination parameters
    const validatedPage = Math.max(1, page);
    const validatedLimit = Math.min(Math.max(1, limit), 100); // Max 100 per page
    const offset = (validatedPage - 1) * validatedLimit;

    // Get total count of actionable tasks
    const countQuery = `
      SELECT COUNT(*) as count
      FROM tasks
      WHERE project_id = $1
        AND status != 'done'
        AND status != 'cancelled'
        AND has_unfinished_dependencies = FALSE
    `;

    const countResult = await databaseConfig.query(countQuery, [projectId]);
    const total = parseInt(countResult.rows[0].count, 10);

    // Get actionable tasks with dependency counts
    const tasksQuery = `
      SELECT
        t.*,
        COALESCE(parent_counts.total_parents, 0) as total_parents,
        COALESCE(parent_counts.completed_parents, 0) as completed_parents
      FROM tasks t
      LEFT JOIN (
        SELECT
          td.child_task_id,
          COUNT(*) as total_parents,
          COUNT(CASE WHEN p.status = 'done' THEN 1 END) as completed_parents
        FROM task_dependencies td
        JOIN tasks p ON td.parent_task_id = p.id
        GROUP BY td.child_task_id
      ) parent_counts ON t.id = parent_counts.child_task_id
      WHERE t.project_id = $1
        AND t.status != 'done'
        AND t.status != 'cancelled'
        AND t.has_unfinished_dependencies = FALSE
      ORDER BY t.priority DESC, t.created_at ASC
      LIMIT $2 OFFSET $3
    `;

    const tasksResult = await databaseConfig.query(tasksQuery, [projectId, validatedLimit, offset]);

    // Calculate inherited priorities for all tasks
    const tasksWithInheritedPriority: ActionableTaskResponse[] = await Promise.all(
      tasksResult.rows.map(async (row: any) => {
        const task = taskFromRow(row);
        const taskResponse = taskToResponse(task);
        const inheritedPriority = await this.calculatePriorityInheritance(task.id);

        return {
          ...taskResponse,
          inheritedPriority,
          parentCount: parseInt(row.total_parents, 10) || 0,
          completedParents: parseInt(row.completed_parents, 10) || 0,
        } as ActionableTaskResponse;
      })
    );

    // Sort by inherited priority (descending), then by base priority, then by created_at
    tasksWithInheritedPriority.sort((a, b) => {
      if (b.inheritedPriority !== a.inheritedPriority) {
        return b.inheritedPriority - a.inheritedPriority;
      }
      if (b.priority !== a.priority) {
        return b.priority - a.priority;
      }
      return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
    });

    const hasMore = total > validatedPage * validatedLimit;

    return {
      tasks: tasksWithInheritedPriority,
      total,
      page: validatedPage,
      limit: validatedLimit,
      hasMore,
    };
  }

  /**
   * Calculate priority inheritance for a task
   *
   * @param taskId - Task ID (UUID)
   * @returns Promise resolving to inherited priority value
   */
  async calculatePriorityInheritance(taskId: string): Promise<number> {
    // Get task's own priority
    const taskQuery = 'SELECT priority, parent_count FROM tasks WHERE id = $1';
    const taskResult = await databaseConfig.query(taskQuery, [taskId]);

    if (taskResult.rows.length === 0) {
      throw new Error('Task not found');
    }

    const taskPriority = taskResult.rows[0].priority as number;
    const parentCount = parseInt(taskResult.rows[0].parent_count, 10) || 0;

    // Get all ancestor priorities
    const ancestorPriorities = await this.getAncestorPriorities(taskId);

    // Calculate median
    let medianPriority: number;
    if (ancestorPriorities.length === 0) {
      // No ancestors, use task's own priority
      medianPriority = taskPriority;
    } else {
      medianPriority = this.calculateMedian(ancestorPriorities);
    }

    // Apply formula: median(ancestor_priorities) × constant × parent_count
    // If no ancestors, use task's own priority
    // If parent_count is 0 (root task), just use task's own priority
    let inheritedPriority: number;
    if (ancestorPriorities.length === 0 || parentCount === 0) {
      // No ancestors or root task: use task's own priority
      inheritedPriority = taskPriority;
    } else {
      // Has ancestors: median × constant × parent_count
      inheritedPriority = medianPriority * PRIORITY_INHERITANCE_CONSTANT * parentCount;
    }

    // Clamp to valid priority range (1.0 - 4.0)
    const clampedPriority = Math.max(1.0, Math.min(4.0, inheritedPriority));

    // Round to 1 decimal place
    return Math.round(clampedPriority * 10) / 10;
  }

  /**
   * Get all ancestor priorities for a task (recursive)
   *
   * @param taskId - Task ID (UUID)
   * @returns Promise resolving to array of priority values
   */
  private async getAncestorPriorities(taskId: string): Promise<number[]> {
    // Traverse up the dependency tree to get all ancestor priorities
    const query = `
      WITH RECURSIVE ancestor_tree AS (
        -- Base case: direct parents
        SELECT
          td.parent_task_id as ancestor_id,
          t.priority,
          1 as depth
        FROM task_dependencies td
        JOIN tasks t ON td.parent_task_id = t.id
        WHERE td.child_task_id = $1

        UNION

        -- Recursive case: parents of parents
        SELECT
          td.parent_task_id as ancestor_id,
          t.priority,
          at.depth + 1 as depth
        FROM task_dependencies td
        JOIN tasks t ON td.parent_task_id = t.id
        JOIN ancestor_tree at ON td.child_task_id = at.ancestor_id
        WHERE at.depth < $2
      )
      SELECT DISTINCT priority FROM ancestor_tree
    `;

    const result = await databaseConfig.query(query, [taskId, MAX_DEPTH]);
    return result.rows.map((row: any) => parseInt(row.priority, 10));
  }

  /**
   * Calculate median value from array of numbers
   *
   * @param values - Array of numbers
   * @returns Median value
   */
  private calculateMedian(values: number[]): number {
    if (values.length === 0) {
      return 1.0; // Default priority
    }

    if (values.length === 1) {
      return values[0];
    }

    // Sort values
    const sorted = [...values].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);

    if (sorted.length % 2 === 0) {
      // Even number of values: average of two middle values
      return (sorted[mid - 1] + sorted[mid]) / 2;
    } else {
      // Odd number of values: middle value
      return sorted[mid];
    }
  }

  /**
   * Get dependency counts for a task
   *
   * @param taskId - Task ID (UUID)
   * @returns Promise resolving to dependency counts
   */
  private async getDependencyCounts(taskId: string): Promise<{
    totalParents: number;
    completedParents: number;
  }> {
    const query = `
      SELECT
        COUNT(*) as total_parents,
        COUNT(CASE WHEN p.status = 'done' THEN 1 END) as completed_parents
      FROM task_dependencies td
      JOIN tasks p ON td.parent_task_id = p.id
      WHERE td.child_task_id = $1
    `;

    const result = await databaseConfig.query(query, [taskId]);
    const row = result.rows[0];

    return {
      totalParents: parseInt(row.total_parents, 10) || 0,
      completedParents: parseInt(row.completed_parents, 10) || 0,
    };
  }

  /**
   * Check if task is actionable based on status and dependency completion
   *
   * @param task - Task object
   * @param completedParents - Number of completed parent dependencies
   * @param totalParents - Total number of parent dependencies
   * @returns True if task is actionable
   */
  private checkActionableStatus(
    task: TaskResponse,
    completedParents: number,
    totalParents: number
  ): boolean {
    // Completed tasks are not actionable
    if (task.status === 'done') {
      return false;
    }

    // Cancelled tasks are not actionable
    if (task.status === 'cancelled') {
      return false;
    }

    // Tasks with no dependencies are actionable (if not done/cancelled)
    if (totalParents === 0) {
      return true;
    }

    // Tasks with all dependencies completed are actionable
    if (completedParents === totalParents) {
      return true;
    }

    // Otherwise, not actionable
    return false;
  }
}

// Singleton instance
export const focusModeService = new FocusModeService();

