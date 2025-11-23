/**
 * Tasks Hook
 *
 * Provides task management functionality with state management,
 * loading states, error handling, and data caching.
 */

import { useState, useCallback, useEffect } from 'react';
import {
  taskService,
  TaskResponse,
  CreateTaskRequest,
  UpdateTaskRequest,
  TaskListResponse,
  TaskStatsResponse,
} from '../services/task.service.ts';

interface TasksState {
  tasks: TaskResponse[];
  currentTask: TaskResponse | null;
  stats: TaskStatsResponse | null;
  total: number;
  page: number;
  limit: number;
  isLoading: boolean;
  error: string | null;
  lastFetch: number | null;
  filters: {
    status?: string;
    priority?: number;
    assignee_id?: string;
    project_id?: string;
  };
}

interface UseTasksReturn extends TasksState {
  fetchProjectTasks: (
    projectId: string,
    filters?: any,
    page?: number,
    limit?: number,
    force?: boolean
  ) => Promise<void>;
  fetchTaskById: (id: string) => Promise<TaskResponse | null>;
  createTask: (projectId: string, data: CreateTaskRequest) => Promise<TaskResponse | null>;
  updateTask: (id: string, data: UpdateTaskRequest) => Promise<TaskResponse | null>;
  deleteTask: (id: string) => Promise<boolean>;
  updateTaskStatus: (id: string, status: string) => Promise<TaskResponse | null>;
  assignTask: (id: string, assigneeId: string) => Promise<TaskResponse | null>;
  getAssignedTasks: (status?: string) => Promise<void>;
  getOverdueTasks: () => Promise<void>;
  fetchTaskStats: (projectId: string, force?: boolean) => Promise<void>;
  setCurrentTask: (task: TaskResponse | null) => void;
  setFilters: (filters: Partial<TasksState['filters']>) => void;
  clearError: () => void;
  invalidateCache: () => void;
}

const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

export const useTasks = (): UseTasksReturn => {
  const [state, setState] = useState<TasksState>({
    tasks: [],
    currentTask: null,
    stats: null,
    total: 0,
    page: 1,
    limit: 20,
    isLoading: false,
    error: null,
    lastFetch: null,
    filters: {},
  });

  const clearError = useCallback(() => {
    setState((prev) => ({ ...prev, error: null }));
  }, []);

  const invalidateCache = useCallback(() => {
    setState((prev) => ({ ...prev, lastFetch: null }));
  }, []);

  const setCurrentTask = useCallback((task: TaskResponse | null) => {
    setState((prev) => ({ ...prev, currentTask: task }));
  }, []);

  const setFilters = useCallback((filters: Partial<TasksState['filters']>) => {
    setState((prev) => ({
      ...prev,
      filters: { ...prev.filters, ...filters },
      lastFetch: null, // Invalidate cache when filters change
    }));
  }, []);

  const fetchProjectTasks = useCallback(
    async (
      projectId: string,
      filters: any = {},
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
        const response: TaskListResponse = await taskService.getProjectTasks(
          projectId,
          filters,
          page,
          limit
        );

        setState((prev) => ({
          ...prev,
          tasks: response.tasks,
          total: response.total,
          page: response.page,
          limit: response.limit,
          isLoading: false,
          lastFetch: now,
          filters,
        }));
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to fetch tasks';
        setState((prev) => ({
          ...prev,
          isLoading: false,
          error: errorMessage,
        }));
      }
    },
    [state.lastFetch]
  );

  const fetchTaskById = useCallback(async (id: string): Promise<TaskResponse | null> => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));

    try {
      const task: TaskResponse = await taskService.getTaskById(id);

      setState((prev) => ({
        ...prev,
        currentTask: task,
        isLoading: false,
      }));

      return task;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch task';
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: errorMessage,
      }));
      return null;
    }
  }, []);

  const createTask = useCallback(
    async (projectId: string, data: CreateTaskRequest): Promise<TaskResponse | null> => {
      setState((prev) => ({ ...prev, isLoading: true, error: null }));

      try {
        const task: TaskResponse = await taskService.createTask(projectId, data);

        setState((prev) => ({
          ...prev,
          tasks: [task, ...prev.tasks],
          currentTask: task,
          isLoading: false,
          lastFetch: null, // Invalidate cache
        }));

        return task;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to create task';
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

  const updateTask = useCallback(
    async (id: string, data: UpdateTaskRequest): Promise<TaskResponse | null> => {
      setState((prev) => ({ ...prev, isLoading: true, error: null }));

      try {
        const task: TaskResponse = await taskService.updateTask(id, data);

        setState((prev) => ({
          ...prev,
          tasks: prev.tasks.map((t) => (t.id === id ? task : t)),
          currentTask: prev.currentTask?.id === id ? task : prev.currentTask,
          isLoading: false,
          lastFetch: null, // Invalidate cache
        }));

        return task;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to update task';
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

  const deleteTask = useCallback(async (id: string): Promise<boolean> => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));

    try {
      const success: boolean = await taskService.deleteTask(id);

      if (success) {
        setState((prev) => ({
          ...prev,
          tasks: prev.tasks.filter((t) => t.id !== id),
          currentTask: prev.currentTask?.id === id ? null : prev.currentTask,
          isLoading: false,
          lastFetch: null, // Invalidate cache
        }));
      }

      return success;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to delete task';
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: errorMessage,
      }));
      return false;
    }
  }, []);

  const updateTaskStatus = useCallback(
    async (id: string, status: string): Promise<TaskResponse | null> => {
      return updateTask(id, { status });
    },
    [updateTask]
  );

  const assignTask = useCallback(
    async (id: string, assigneeId: string): Promise<TaskResponse | null> => {
      return updateTask(id, { assignee_id: assigneeId });
    },
    [updateTask]
  );

  const getAssignedTasks = useCallback(async (status?: string): Promise<void> => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));

    try {
      const tasks: TaskResponse[] = await taskService.getAssignedTasks(status);

      setState((prev) => ({
        ...prev,
        tasks,
        total: tasks.length,
        page: 1,
        limit: tasks.length,
        isLoading: false,
        lastFetch: Date.now(),
      }));
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Failed to fetch assigned tasks';
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: errorMessage,
      }));
    }
  }, []);

  const getOverdueTasks = useCallback(async (): Promise<void> => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));

    try {
      const tasks: TaskResponse[] = await taskService.getOverdueTasks();

      setState((prev) => ({
        ...prev,
        tasks,
        total: tasks.length,
        page: 1,
        limit: tasks.length,
        isLoading: false,
        lastFetch: Date.now(),
      }));
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch overdue tasks';
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: errorMessage,
      }));
    }
  }, []);

  const fetchTaskStats = useCallback(
    async (projectId: string, force: boolean = false): Promise<void> => {
      const now = Date.now();
      if (!force && state.lastFetch && now - state.lastFetch < CACHE_DURATION) {
        return;
      }

      setState((prev) => ({ ...prev, isLoading: true, error: null }));

      try {
        const stats: TaskStatsResponse = await taskService.getTaskStats(projectId);

        setState((prev) => ({
          ...prev,
          stats,
          isLoading: false,
        }));
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to fetch task stats';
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
    fetchProjectTasks,
    fetchTaskById,
    createTask,
    updateTask,
    deleteTask,
    updateTaskStatus,
    assignTask,
    getAssignedTasks,
    getOverdueTasks,
    fetchTaskStats,
    setCurrentTask,
    setFilters,
    clearError,
    invalidateCache,
  };
};
