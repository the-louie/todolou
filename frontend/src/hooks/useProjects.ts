/**
 * Projects Hook
 *
 * Provides project management functionality with state management,
 * loading states, error handling, and data caching.
 */

import { useState, useCallback, useEffect } from 'react';
import {
  projectService,
  ProjectResponse,
  CreateProjectRequest,
  UpdateProjectRequest,
  ProjectListResponse,
  ProjectStatsResponse,
} from '../services/project.service.ts';

interface ProjectsState {
  projects: ProjectResponse[];
  currentProject: ProjectResponse | null;
  stats: ProjectStatsResponse | null;
  total: number;
  page: number;
  limit: number;
  isLoading: boolean;
  error: string | null;
  lastFetch: number | null;
}

interface UseProjectsReturn extends ProjectsState {
  fetchProjects: (
    includeArchived?: boolean,
    page?: number,
    limit?: number,
    force?: boolean
  ) => Promise<void>;
  fetchProjectById: (id: string) => Promise<ProjectResponse | null>;
  createProject: (data: CreateProjectRequest) => Promise<ProjectResponse | null>;
  updateProject: (id: string, data: UpdateProjectRequest) => Promise<ProjectResponse | null>;
  deleteProject: (id: string, softDelete?: boolean) => Promise<boolean>;
  archiveProject: (id: string) => Promise<ProjectResponse | null>;
  unarchiveProject: (id: string) => Promise<ProjectResponse | null>;
  fetchStats: (force?: boolean) => Promise<void>;
  setCurrentProject: (project: ProjectResponse | null) => void;
  clearError: () => void;
  invalidateCache: () => void;
}

const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

export const useProjects = (): UseProjectsReturn => {
  const [state, setState] = useState<ProjectsState>({
    projects: [],
    currentProject: null,
    stats: null,
    total: 0,
    page: 1,
    limit: 20,
    isLoading: false,
    error: null,
    lastFetch: null,
  });

  const clearError = useCallback(() => {
    setState((prev) => ({ ...prev, error: null }));
  }, []);

  const invalidateCache = useCallback(() => {
    setState((prev) => ({ ...prev, lastFetch: null }));
  }, []);

  const setCurrentProject = useCallback((project: ProjectResponse | null) => {
    setState((prev) => ({ ...prev, currentProject: project }));
  }, []);

  const fetchProjects = useCallback(
    async (
      includeArchived: boolean = false,
      page: number = 1,
      limit: number = 20,
      force: boolean = false
    ): Promise<void> => {
      const now = Date.now();
      if (!force && state.lastFetch && now - state.lastFetch < CACHE_DURATION) {
        return;
      }

      setState((prev) => ({ ...prev, isLoading: true, error: null }));

      try {
        const response: ProjectListResponse = await projectService.getProjects({
          includeArchived,
          page,
          limit,
        });

        setState((prev) => ({
          ...prev,
          projects: response.projects,
          total: response.total,
          page: response.page,
          limit: response.limit,
          isLoading: false,
          lastFetch: now,
        }));
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to fetch projects';
        setState((prev) => ({
          ...prev,
          isLoading: false,
          error: errorMessage,
        }));
      }
    },
    [state.lastFetch]
  );

  const fetchProjectById = useCallback(async (id: string): Promise<ProjectResponse | null> => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));

    try {
      const project: ProjectResponse = await projectService.getProjectById(id);

      setState((prev) => ({
        ...prev,
        currentProject: project,
        isLoading: false,
      }));

      return project;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch project';
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: errorMessage,
      }));
      return null;
    }
  }, []);

  const createProject = useCallback(
    async (data: CreateProjectRequest): Promise<ProjectResponse | null> => {
      setState((prev) => ({ ...prev, isLoading: true, error: null }));

      try {
        const project: ProjectResponse = await projectService.createProject(data);

        setState((prev) => ({
          ...prev,
          projects: [project, ...prev.projects],
          currentProject: project,
          isLoading: false,
          lastFetch: null, // Invalidate cache
        }));

        return project;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to create project';
        setState((prev) => ({
          ...prev,
          isLoading: false,
          error: errorMessage,
        }));
        return null;
      }
    },
    []
  );

  const updateProject = useCallback(
    async (id: string, data: UpdateProjectRequest): Promise<ProjectResponse | null> => {
      setState((prev) => ({ ...prev, isLoading: true, error: null }));

      try {
        const project: ProjectResponse = await projectService.updateProject(id, data);

        setState((prev) => ({
          ...prev,
          projects: prev.projects.map((p) => (p.id === id ? project : p)),
          currentProject: prev.currentProject?.id === id ? project : prev.currentProject,
          isLoading: false,
          lastFetch: null, // Invalidate cache
        }));

        return project;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to update project';
        setState((prev) => ({
          ...prev,
          isLoading: false,
          error: errorMessage,
        }));
        return null;
      }
    },
    []
  );

  const deleteProject = useCallback(
    async (id: string, softDelete: boolean = true): Promise<boolean> => {
      setState((prev) => ({ ...prev, isLoading: true, error: null }));

      try {
        await projectService.deleteProject(id, softDelete);
        const success = true;

        if (success) {
          setState((prev) => ({
            ...prev,
            projects: prev.projects.filter((p) => p.id !== id),
            currentProject: prev.currentProject?.id === id ? null : prev.currentProject,
            isLoading: false,
            lastFetch: null, // Invalidate cache
          }));
        }

        return success;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to delete project';
        setState((prev) => ({
          ...prev,
          isLoading: false,
          error: errorMessage,
        }));
        return false;
      }
    },
    []
  );

  const archiveProject = useCallback(
    async (id: string): Promise<ProjectResponse | null> => {
      setState((prev) => ({ ...prev, isLoading: true, error: null }));

      try {
        const project: ProjectResponse = await projectService.archiveProject(id);

        setState((prev) => ({
          ...prev,
          projects: prev.projects.map((p) => (p.id === id ? project : p)),
          currentProject: prev.currentProject?.id === id ? project : prev.currentProject,
          isLoading: false,
          lastFetch: null, // Invalidate cache
        }));

        return project;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to archive project';
        setState((prev) => ({
          ...prev,
          isLoading: false,
          error: errorMessage,
        }));
        return null;
      }
    },
    []
  );

  const unarchiveProject = useCallback(
    async (id: string): Promise<ProjectResponse | null> => {
      setState((prev) => ({ ...prev, isLoading: true, error: null }));

      try {
        const project: ProjectResponse = await projectService.unarchiveProject(id);

        setState((prev) => ({
          ...prev,
          projects: prev.projects.map((p) => (p.id === id ? project : p)),
          currentProject: prev.currentProject?.id === id ? project : prev.currentProject,
          isLoading: false,
          lastFetch: null, // Invalidate cache
        }));

        return project;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to unarchive project';
        setState((prev) => ({
          ...prev,
          isLoading: false,
          error: errorMessage,
        }));
        return null;
      }
    },
    []
  );

  const fetchStats = useCallback(
    async (force: boolean = false): Promise<void> => {
      const now = Date.now();
      if (!force && state.lastFetch && now - state.lastFetch < CACHE_DURATION) {
        return;
      }

      setState((prev) => ({ ...prev, isLoading: true, error: null }));

      try {
        const stats: ProjectStatsResponse = await projectService.getProjectStats();

        setState((prev) => ({
          ...prev,
          stats,
          isLoading: false,
        }));
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : 'Failed to fetch project stats';
        setState((prev) => ({
          ...prev,
          isLoading: false,
          error: errorMessage,
        }));
      }
    },
    [state.lastFetch]
  );

  return {
    ...state,
    fetchProjects,
    fetchProjectById,
    createProject,
    updateProject,
    deleteProject,
    archiveProject,
    unarchiveProject,
    fetchStats,
    setCurrentProject,
    clearError,
    invalidateCache,
  };
};
