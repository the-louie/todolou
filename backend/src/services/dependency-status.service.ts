/**
 * Dependency Status Change service for ToDoLo
 *
 * Handles automatic updates to dependency status when task statuses change.
 * Ensures Focus Mode stays accurate by updating has_unfinished_dependencies flags.
 */

import databaseConfig from '../config/database.js';
import { PoolClient } from 'pg';
import { TaskStatus } from '../types/task.types.js';
import { eventsService } from './events.service.js';

const MAX_DEPTH = 16;

/**
 * Dependency Status Change service class
 */
export class DependencyStatusService {
  /**
   * Handle task status change and update affected dependencies
   *
   * @param client - Database client (for transactions)
   * @param taskId - Task ID whose status changed
   * @param oldStatus - Previous task status
   * @param newStatus - New task status
   * @param projectId - Project ID (for events)
   * @param userId - User ID who triggered the change (for events)
   * @returns Promise resolving to array of affected child task IDs
   */
  async handleTaskStatusChange(
    client: PoolClient,
    taskId: string,
    oldStatus: TaskStatus,
    newStatus: TaskStatus,
    projectId: string,
    userId: string
  ): Promise<string[]> {
    // Check if recalculation is needed
    if (!this.shouldRecalculateDependencies(oldStatus, newStatus)) {
      return [];
    }

    // Emit task status changed event
    eventsService.emit('TASK_STATUS_CHANGED', {
      taskId,
      projectId,
      userId,
      timestamp: new Date().toISOString(),
      data: {
        oldStatus,
        newStatus,
      },
    });

    // Get all affected child tasks
    const affectedTaskIds = await this.getAffectedChildTasks(client, taskId);

    // Early return if no children
    if (affectedTaskIds.length === 0) {
      return [];
    }

    // Batch update dependency status for all affected tasks
    await this.batchUpdateDependencyStatus(client, affectedTaskIds);

    // Emit events for each affected task
    for (const affectedTaskId of affectedTaskIds) {
      // Get task details for event data
      const taskQuery = 'SELECT status, has_unfinished_dependencies FROM tasks WHERE id = $1';
      const taskResult = await client.query(taskQuery, [affectedTaskId]);

      if (taskResult.rows.length > 0) {
        const task = taskResult.rows[0];
        const isActionable = task.status !== 'done' &&
                            task.status !== 'cancelled' &&
                            !task.has_unfinished_dependencies;

        // Emit dependency status updated event
        eventsService.emit('DEPENDENCY_STATUS_UPDATED', {
          taskId: affectedTaskId,
          projectId,
          userId,
          timestamp: new Date().toISOString(),
          data: {
            parentTaskId: taskId,
            parentTaskStatus: newStatus,
            hasUnfinishedDependencies: task.has_unfinished_dependencies,
          },
        });

        // Emit actionable status change events
        // Note: We need to check previous state, but for MVP we'll emit based on current state
        // Future: Store previous state to emit accurate actionable change events
        if (isActionable) {
          eventsService.emit('TASK_BECAME_ACTIONABLE', {
            taskId: affectedTaskId,
            projectId,
            userId,
            timestamp: new Date().toISOString(),
            data: {
              parentTaskId: taskId,
              parentTaskStatus: newStatus,
            },
          });
        } else if (task.status !== 'done' && task.status !== 'cancelled') {
          eventsService.emit('TASK_BECAME_NON_ACTIONABLE', {
            taskId: affectedTaskId,
            projectId,
            userId,
            timestamp: new Date().toISOString(),
            data: {
              parentTaskId: taskId,
              parentTaskStatus: newStatus,
            },
          });
        }
      }
    }

    return affectedTaskIds;
  }

  /**
   * Determine if status change requires dependency recalculation
   *
   * @param oldStatus - Previous task status
   * @param newStatus - New task status
   * @returns True if recalculation is needed
   */
  shouldRecalculateDependencies(oldStatus: TaskStatus, newStatus: TaskStatus): boolean {
    // Status changed to 'done' or 'cancelled' - children may become actionable
    if (newStatus === 'done' || newStatus === 'cancelled') {
      return true;
    }

    // Status changed from 'done' or 'cancelled' - children may become non-actionable
    if (oldStatus === 'done' || oldStatus === 'cancelled') {
      return true;
    }

    // Other status changes don't affect dependency status
    return false;
  }

  /**
   * Get all child tasks affected by parent status change (recursive)
   *
   * @param client - Database client (for transactions)
   * @param taskId - Parent task ID
   * @returns Promise resolving to array of affected child task IDs
   */
  private async getAffectedChildTasks(client: PoolClient, taskId: string): Promise<string[]> {
    // Use recursive CTE to find all descendants
    const query = `
      WITH RECURSIVE descendants AS (
        -- Base case: direct children
        SELECT
          td.child_task_id as descendant_id,
          1 as depth
        FROM task_dependencies td
        WHERE td.parent_task_id = $1

        UNION

        -- Recursive case: children of children
        SELECT
          td.child_task_id as descendant_id,
          d.depth + 1 as depth
        FROM task_dependencies td
        JOIN descendants d ON td.parent_task_id = d.descendant_id
        WHERE d.depth < $2
      )
      SELECT DISTINCT descendant_id FROM descendants
    `;

    const result = await client.query(query, [taskId, MAX_DEPTH]);
    return result.rows.map((row: any) => row.descendant_id);
  }

  /**
   * Batch update dependency status for multiple tasks
   *
   * @param client - Database client (for transactions)
   * @param taskIds - Array of task IDs to update
   * @returns Promise resolving when updates complete
   */
  private async batchUpdateDependencyStatus(
    client: PoolClient,
    taskIds: string[]
  ): Promise<void> {
    if (taskIds.length === 0) {
      return;
    }

    // Single UPDATE query for all affected tasks
    // Update has_unfinished_dependencies based on current parent statuses
    const updateQuery = `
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
      WHERE id = ANY($1::uuid[])
    `;

    await client.query(updateQuery, [taskIds]);
  }

  /**
   * Update child dependency status for a single task (used by dependency service)
   *
   * @param client - Database client (for transactions)
   * @param taskId - Task ID to update
   * @returns Promise resolving when update completes
   */
  async updateChildDependencyStatus(client: PoolClient, taskId: string): Promise<void> {
    // Get all child tasks
    const childTasksQuery = `
      SELECT DISTINCT child_task_id
      FROM task_dependencies
      WHERE parent_task_id = $1
    `;

    const childResult = await client.query(childTasksQuery, [taskId]);
    const childTaskIds = childResult.rows.map((row: any) => row.child_task_id);

    if (childTaskIds.length === 0) {
      return;
    }

    // Batch update all child tasks
    await this.batchUpdateDependencyStatus(client, childTaskIds);
  }
}

// Singleton instance
export const dependencyStatusService = new DependencyStatusService();

