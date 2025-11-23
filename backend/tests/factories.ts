/**
 * Test data factories for consistent test data generation
 */

import { UserResponse } from '../src/types/user.types.js';
import { ProjectResponse } from '../src/types/project.types.js';
import { TaskResponse } from '../src/types/task.types.js';

/**
 * Create a test user with consistent data
 */
export function createTestUser(overrides: Partial<UserResponse> = {}): UserResponse {
  const baseUser: UserResponse = {
    id: '550e8400-e29b-41d4-a716-446655440000',
    email: 'test@example.com',
    first_name: 'Test',
    last_name: 'User',
    created_at: new Date(),
    updated_at: new Date(),
  };

  return { ...baseUser, ...overrides };
}

/**
 * Create a test project with consistent data
 */
export function createTestProject(overrides: Partial<ProjectResponse> = {}): ProjectResponse {
  const baseProject: ProjectResponse = {
    id: '660e8400-e29b-41d4-a716-446655440001',
    name: 'Test Project',
    description: 'A test project',
    owner_id: '550e8400-e29b-41d4-a716-446655440000',
    is_archived: false,
    created_at: new Date(),
    updated_at: new Date(),
  };

  return { ...baseProject, ...overrides };
}

/**
 * Create a test task with consistent data
 */
export function createTestTask(overrides: Partial<TaskResponse> = {}): TaskResponse {
  const baseTask: TaskResponse = {
    id: '770e8400-e29b-41d4-a716-446655440002',
    title: 'Test Task',
    description: 'A test task description',
    project_id: '660e8400-e29b-41d4-a716-446655440001',
    assignee_id: '550e8400-e29b-41d4-a716-446655440000',
    priority: 3,
    status: 'todo',
    deadline: null,
    created_at: new Date(),
    updated_at: new Date(),
  };

  return { ...baseTask, ...overrides };
}

/**
 * Create serialized versions for API response testing
 */
export function createTestUserSerialized(overrides: Partial<UserResponse> = {}): any {
  const user = createTestUser(overrides);
  return {
    ...user,
    created_at: user.created_at.toISOString(),
    updated_at: user.updated_at.toISOString(),
  };
}

export function createTestProjectSerialized(overrides: Partial<ProjectResponse> = {}): any {
  const project = createTestProject(overrides);
  return {
    ...project,
    created_at: project.created_at.toISOString(),
    updated_at: project.updated_at.toISOString(),
  };
}

export function createTestTaskSerialized(overrides: Partial<TaskResponse> = {}): any {
  const task = createTestTask(overrides);
  return {
    ...task,
    created_at: task.created_at.toISOString(),
    updated_at: task.updated_at.toISOString(),
    deadline: task.deadline?.toISOString() || null,
  };
}

/**
 * Create multiple test users
 */
export function createTestUsers(count: number): UserResponse[] {
  return Array.from({ length: count }, (_, index) =>
    createTestUser({
      id: `550e8400-e29b-41d4-a716-446655440${index.toString().padStart(3, '0')}`,
      email: `test${index}@example.com`,
      first_name: `Test${index}`,
      last_name: `User${index}`,
    })
  );
}

/**
 * Create multiple test projects for a user
 */
export function createTestProjectsForUser(userId: string, count: number): ProjectResponse[] {
  return Array.from({ length: count }, (_, index) =>
    createTestProject({
      id: `660e8400-e29b-41d4-a716-446655440${index.toString().padStart(3, '0')}`,
      name: `Test Project ${index + 1}`,
      description: `Description for project ${index + 1}`,
      owner_id: userId,
    })
  );
}

/**
 * Create multiple test tasks for a project
 */
export function createTestTasksForProject(projectId: string, assigneeId: string, count: number): TaskResponse[] {
  return Array.from({ length: count }, (_, index) =>
    createTestTask({
      id: `770e8400-e29b-41d4-a716-44665544${index.toString().padStart(3, '0')}`,
      title: `Test Task ${index + 1}`,
      description: `Description for task ${index + 1}`,
      project_id: projectId,
      assignee_id: assigneeId,
      priority: ((index % 4) + 1) as 1 | 2 | 3 | 4,
      status: ['todo', 'in_progress', 'done', 'cancelled'][index % 4] as any,
    })
  );
}
