/**
 * Project Service
 *
 * Handles all project-related API operations including CRUD operations,
 * archiving, and statistics.
 */

import apiClient, { ApiResponse } from './api.ts';

// Type definitions matching backend
export interface ProjectResponse {
  id: string;
  name: string;
  description?: string;
  owner_id: string;
  is_archived: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateProjectRequest {
  name: string;
  description?: string;
}

export interface UpdateProjectRequest {
  name?: string;
  description?: string;
  is_archived?: boolean;
}

export interface ProjectListResponse {
  projects: ProjectResponse[];
  total: number;
  page: number;
  limit: number;
}

export interface ProjectStatsResponse {
  total_projects: number;
  active_projects: number;
  archived_projects: number;
  total_tasks: number;
  completed_tasks: number;
}

export interface ProjectsListResponse extends ApiResponse<ProjectListResponse> {}
export interface ProjectSingleResponse extends ApiResponse<ProjectResponse> {}
export interface ProjectCreateResponse extends ApiResponse<ProjectResponse> {}
export interface ProjectUpdateResponse extends ApiResponse<ProjectResponse> {}
export interface ProjectStatsApiResponse extends ApiResponse<ProjectStatsResponse> {}
export interface ProjectDeleteResponse extends ApiResponse<{ message: string }> {}

/**
 * Project service class
 */
class ProjectService {
  /**
   * Get all projects for the current user
   */
  async getProjects(params?: {
    includeArchived?: boolean;
    page?: number;
    limit?: number;
  }): Promise<ProjectListResponse> {
    const queryParams: Record<string, string> = {};

    if (params?.includeArchived !== undefined) {
      queryParams.includeArchived = params.includeArchived.toString();
    }

    if (params?.page !== undefined) {
      queryParams.page = params.page.toString();
    }

    if (params?.limit !== undefined) {
      queryParams.limit = params.limit.toString();
    }

    return apiClient.get<ProjectsListResponse>('/projects', queryParams);
  }

  /**
   * Get a specific project by ID
   */
  async getProjectById(projectId: string): Promise<ProjectResponse> {
    const response = await apiClient.get<ProjectSingleResponse>(`/projects/${projectId}`);

    if (response.success && response.data) {
      return response.data;
    }

    throw new Error(response.message || 'Failed to get project');
  }

  /**
   * Create a new project
   */
  async createProject(projectData: CreateProjectRequest): Promise<ProjectResponse> {
    const response = await apiClient.post<ProjectCreateResponse>('/projects', projectData);

    if (response.success && response.data) {
      return response.data;
    }

    throw new Error(response.message || 'Failed to create project');
  }

  /**
   * Update an existing project
   */
  async updateProject(projectId: string, updates: UpdateProjectRequest): Promise<ProjectResponse> {
    const response = await apiClient.put<ProjectUpdateResponse>(`/projects/${projectId}`, updates);

    if (response.success && response.data) {
      return response.data;
    }

    throw new Error(response.message || 'Failed to update project');
  }

  /**
   * Delete a project (soft delete by default)
   */
  async deleteProject(projectId: string, softDelete: boolean = true): Promise<{ message: string }> {
    const params: Record<string, string> = {};
    if (!softDelete) {
      params.softDelete = 'false';
    }

    const response = await apiClient.delete<ProjectDeleteResponse>(
      `/projects/${projectId}`,
      params
    );

    if (response.success && response.data) {
      return response.data;
    }

    throw new Error(response.message || 'Failed to delete project');
  }

  /**
   * Archive a project
   */
  async archiveProject(projectId: string): Promise<ProjectResponse> {
    const response = await apiClient.put<ProjectUpdateResponse>(`/projects/${projectId}/archive`);

    if (response.success && response.data) {
      return response.data;
    }

    throw new Error(response.message || 'Failed to archive project');
  }

  /**
   * Unarchive a project
   */
  async unarchiveProject(projectId: string): Promise<ProjectResponse> {
    const response = await apiClient.put<ProjectUpdateResponse>(`/projects/${projectId}/unarchive`);

    if (response.success && response.data) {
      return response.data;
    }

    throw new Error(response.message || 'Failed to unarchive project');
  }

  /**
   * Get project statistics for the current user
   */
  async getProjectStats(): Promise<ProjectStatsResponse> {
    const response = await apiClient.get<ProjectStatsApiResponse>('/projects/stats');

    if (response.success && response.data) {
      return response.data;
    }

    throw new Error(response.message || 'Failed to get project statistics');
  }
}

// Export singleton instance
export const projectService = new ProjectService();
export default projectService;
