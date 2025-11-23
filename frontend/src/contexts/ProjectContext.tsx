/**
 * Project Context Provider
 *
 * Provides current project state and project-related operations throughout the application.
 * Wraps the useProjects hook and adds current project selection management.
 */

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useProjects as useProjectsHook } from '../hooks/useProjects';
import type { ProjectResponse } from '../services/project.service';

interface ProjectContextValue {
  currentProject: ProjectResponse | null;
  setCurrentProject: (project: ProjectResponse | null) => void;
  projects: ProjectResponse[];
  stats: any;
  total: number;
  page: number;
  limit: number;
  isLoading: boolean;
  error: string | null;
  fetchProjects: (
    includeArchived?: boolean,
    page?: number,
    limit?: number,
    force?: boolean
  ) => Promise<void>;
  fetchProjectById: (id: string) => Promise<ProjectResponse | null>;
  createProject: (data: {
    name: string;
    description?: string;
  }) => Promise<ProjectResponse | null>;
  updateProject: (
    id: string,
    data: {
      name?: string;
      description?: string;
      is_archived?: boolean;
    }
  ) => Promise<ProjectResponse | null>;
  deleteProject: (id: string, softDelete?: boolean) => Promise<boolean>;
  archiveProject: (id: string) => Promise<ProjectResponse | null>;
  unarchiveProject: (id: string) => Promise<ProjectResponse | null>;
  fetchStats: (force?: boolean) => Promise<void>;
  clearError: () => void;
  invalidateCache: () => void;
}

const ProjectContext = createContext<ProjectContextValue | undefined>(undefined);

interface ProjectProviderProps {
  children: ReactNode;
}

const CURRENT_PROJECT_STORAGE_KEY = 'todolou_current_project_id';

/**
 * ProjectProvider component that wraps authenticated routes and provides project context
 *
 * @example
 * ```tsx
 * <ProjectProvider>
 *   <ProtectedRoutes />
 * </ProjectProvider>
 * ```
 */
export const ProjectProvider: React.FC<ProjectProviderProps> = ({ children }) => {
  const projectsHook = useProjectsHook();
  const [currentProject, setCurrentProjectState] = useState<ProjectResponse | null>(null);

  // Load current project from localStorage on mount
  useEffect(() => {
    const storedProjectId = localStorage.getItem(CURRENT_PROJECT_STORAGE_KEY);
    if (storedProjectId && projectsHook.projects.length > 0) {
      const project = projectsHook.projects.find((p) => p.id === storedProjectId);
      if (project) {
        setCurrentProjectState(project);
      }
    }
  }, [projectsHook.projects]);

  const setCurrentProject = (project: ProjectResponse | null) => {
    setCurrentProjectState(project);
    if (project) {
      localStorage.setItem(CURRENT_PROJECT_STORAGE_KEY, project.id);
    } else {
      localStorage.removeItem(CURRENT_PROJECT_STORAGE_KEY);
    }
  };

  const value: ProjectContextValue = {
    ...projectsHook,
    currentProject,
    setCurrentProject,
  };

  return <ProjectContext.Provider value={value}>{children}</ProjectContext.Provider>;
};

/**
 * Hook to access project context
 *
 * @throws {Error} If used outside ProjectProvider
 * @returns Project context value
 *
 * @example
 * ```tsx
 * const { currentProject, projects, fetchProjects } = useProjectContext();
 * ```
 */
export const useProjectContext = (): ProjectContextValue => {
  const context = useContext(ProjectContext);
  if (context === undefined) {
    throw new Error('useProjectContext must be used within a ProjectProvider');
  }
  return context;
};

