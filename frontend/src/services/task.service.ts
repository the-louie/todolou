/**
 * Task Service
 *
 * Handles all task-related API operations including CRUD operations,
 * status updates, assignment, and filtering.
 */

import apiClient, { ApiResponse } from './api.ts';

// Type definitions matching backend
export interface TaskResponse {
  id: string;
  title: string;
  description?: string;
  project_id: string;
  assignee_id?: string;
  priority: number;
  status: string;
  deadline?: string;
  created_at: string;
  updated_at: string;
}

export interface CreateTaskRequest {
  title: string;
  description?: string;
  assignee_id?: string;
  priority?: number;
  status?: string;
  deadline?: string;
}

export interface UpdateTaskRequest {
  title?: string;
  description?: string;
  assignee_id?: string;
  priority?: number;
  status?: string;
  deadline?: string;
}

export interface TaskListResponse {
  tasks: TaskResponse[];
  total: number;
  page: number;
  limit: number;
}

export interface TaskStatsResponse {
  total_tasks: number;
  completed_tasks: number;
  pending_tasks: number;
  in_progress_tasks: number;
  overdue_tasks: number;
}

export interface TasksListResponse extends ApiResponse<TaskListResponse> {}
export interface TaskSingleResponse extends ApiResponse<TaskResponse> {}
export interface TaskCreateResponse extends ApiResponse<TaskResponse> {}
export interface TaskUpdateResponse extends ApiResponse<TaskResponse> {}
export interface TaskDeleteResponse extends ApiResponse<{ message: string }> {}
export interface TaskStatsApiResponse extends ApiResponse<TaskStatsResponse> {}

/**
 * Task service class
 */
class TaskService {
  /**
   * Get all tasks for a specific project
   */
  async getProjectTasks(
    projectId: string,
    params?: {
      status?: string;
      priority?: number;
      assignee_id?: string;
      page?: number;
      limit?: number;
    }
  ): Promise<TaskListResponse> {
    const queryParams: Record<string, string> = {};

    if (params?.status) queryParams.status = params.status;
    if (params?.priority !== undefined) queryParams.priority = params.priority.toString();
    if (params?.assignee_id) queryParams.assignee_id = params.assignee_id;
    if (params?.page !== undefined) queryParams.page = params.page.toString();
    if (params?.limit !== undefined) queryParams.limit = params.limit.toString();

    const response = await apiClient.get<TasksListResponse>(
      `/projects/${projectId}/tasks`,
      queryParams
    );

    if (response.success && response.data) {
      return response.data;
    }

    throw new Error(response.message || 'Failed to get project tasks');
  }

  /**
   * Get a specific task by ID
   */
  async getTaskById(taskId: string): Promise<TaskResponse> {
    const response = await apiClient.get<TaskSingleResponse>(`/tasks/${taskId}`);

    if (response.success && response.data) {
      return response.data;
    }

    throw new Error(response.message || 'Failed to get task');
  }

  /**
   * Create a new task in a project
   */
  async createTask(projectId: string, taskData: CreateTaskRequest): Promise<TaskResponse> {
    const response = await apiClient.post<TaskCreateResponse>(
      `/projects/${projectId}/tasks`,
      taskData
    );

    if (response.success && response.data) {
      return response.data;
    }

    throw new Error(response.message || 'Failed to create task');
  }

  /**
   * Update an existing task
   */
  async updateTask(taskId: string, updates: UpdateTaskRequest): Promise<TaskResponse> {
    const response = await apiClient.put<TaskUpdateResponse>(`/tasks/${taskId}`, updates);

    if (response.success && response.data) {
      return response.data;
    }

    throw new Error(response.message || 'Failed to update task');
  }

  /**
   * Delete a task
   */
  async deleteTask(taskId: string): Promise<{ message: string }> {
    const response = await apiClient.delete<TaskDeleteResponse>(`/tasks/${taskId}`);

    if (response.success && response.data) {
      return response.data;
    }

    throw new Error(response.message || 'Failed to delete task');
  }

  /**
   * Update task status
   */
  async updateTaskStatus(taskId: string, status: string): Promise<TaskResponse> {
    const response = await apiClient.put<TaskUpdateResponse>(`/tasks/${taskId}/status`, { status });

    if (response.success && response.data) {
      return response.data;
    }

    throw new Error(response.message || 'Failed to update task status');
  }

  /**
   * Assign/unassign a task to a user
   */
  async assignTask(taskId: string, assigneeId?: string): Promise<TaskResponse> {
    const response = await apiClient.put<TaskUpdateResponse>(`/tasks/${taskId}/assign`, {
      assignee_id: assigneeId || null,
    });

    if (response.success && response.data) {
      return response.data;
    }

    throw new Error(response.message || 'Failed to assign task');
  }

  /**
   * Get tasks assigned to the current user
   */
  async getAssignedTasks(status?: string): Promise<TaskListResponse> {
    const queryParams: Record<string, string> = {};
    if (status) queryParams.status = status;

    const response = await apiClient.get<TasksListResponse>('/tasks/assigned', queryParams);

    if (response.success && response.data) {
      return response.data;
    }

    throw new Error(response.message || 'Failed to get assigned tasks');
  }

  /**
   * Get overdue tasks for the current user
   */
  async getOverdueTasks(): Promise<TaskListResponse> {
    const response = await apiClient.get<TasksListResponse>('/tasks/overdue');

    if (response.success && response.data) {
      return response.data;
    }

    throw new Error(response.message || 'Failed to get overdue tasks');
  }

  /**
   * Get task statistics for a project
   */
  async getTaskStats(projectId: string): Promise<TaskStatsResponse> {
    const response = await apiClient.get<TaskStatsApiResponse>(
      `/projects/${projectId}/tasks/stats`
    );

    if (response.success && response.data) {
      return response.data;
    }

    throw new Error(response.message || 'Failed to get task statistics');
  }
}

// Export singleton instance
export const taskService = new TaskService();
export default taskService;
