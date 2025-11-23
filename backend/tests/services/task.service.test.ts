/**
 * Task service unit tests
 */

import { taskService } from '../../src/services/task.service.js';
import { TASK_STATUSES, TASK_PRIORITIES } from '../../src/types/task.types.js';

// Mock dependencies
jest.mock('../../src/config/database.js');
jest.mock('../../src/services/project.service.js');

const testUserId = '550e8400-e29b-41d4-a716-446655440000';
const testProjectId = '660e8400-e29b-41d4-a716-446655440001';
const testTaskId = '770e8400-e29b-41d4-a716-446655440002';

const testTask = {
  id: testTaskId,
  title: 'Test Task',
  description: 'A test task',
  project_id: testProjectId,
  assignee_id: testUserId,
  priority: TASK_PRIORITIES.HIGH,
  status: TASK_STATUSES.TODO,
  deadline: new Date('2025-12-31'),
  created_at: new Date(),
  updated_at: new Date(),
};

describe('TaskService', () => {
  let mockDatabaseConfig: any;
  let mockProjectService: any;

  beforeEach(() => {
    // Reset all mocks
    jest.clearAllMocks();

    // Mock database config
    mockDatabaseConfig = {
      query: jest.fn(),
    };

    // Mock project service
    mockProjectService = {
      userOwnsProject: jest.fn(),
    };

    // Import and mock the modules
    const mockDbModule = require('../../src/config/database.js');
    mockDbModule.default = mockDatabaseConfig;

    const mockProjectModule = require('../../src/services/project.service.js');
    mockProjectModule.projectService = mockProjectService;
  });

  describe('getProjectTasks', () => {
    beforeEach(() => {
      mockProjectService.userOwnsProject.mockResolvedValue(true);
    });

    it('should return project tasks for authorized user', async () => {
      mockDatabaseConfig.query.mockResolvedValue({ rows: [testTask] });

      const result = await taskService.getProjectTasks(testProjectId, testUserId);

      expect(result).toHaveLength(1);
      expect(result?.[0]?.title).toBe(testTask.title);
      expect(mockProjectService.userOwnsProject).toHaveBeenCalledWith(testProjectId, testUserId);
    });

    it('should throw error for unauthorized access', async () => {
      mockProjectService.userOwnsProject.mockResolvedValue(false);

      await expect(taskService.getProjectTasks(testProjectId, testUserId))
        .rejects.toThrow('Unauthorized: Project not found or access denied');
    });

    it('should apply status filter', async () => {
      mockDatabaseConfig.query.mockResolvedValue({ rows: [testTask] });

      await taskService.getProjectTasks(testProjectId, testUserId, { status: TASK_STATUSES.TODO });

      expect(mockDatabaseConfig.query).toHaveBeenCalledWith(
        expect.stringContaining('status = $2'),
        [testProjectId, TASK_STATUSES.TODO]
      );
    });
  });

  describe('getTaskById', () => {
    it('should return task if user owns project', async () => {
      mockDatabaseConfig.query.mockResolvedValue({ rows: [testTask] });

      const result = await taskService.getTaskById(testTaskId, testUserId);

      expect(result).toBeDefined();
      expect(result?.id).toBe(testTaskId);
    });

    it('should return null if task not found', async () => {
      mockDatabaseConfig.query.mockResolvedValue({ rows: [] });

      const result = await taskService.getTaskById(testTaskId, testUserId);

      expect(result).toBeNull();
    });
  });

  describe('createTask', () => {
    beforeEach(() => {
      mockProjectService.userOwnsProject.mockResolvedValue(true);
    });

    it('should create a new task', async () => {
      mockDatabaseConfig.query.mockResolvedValue({ rows: [testTask] });

      const result = await taskService.createTask(testProjectId, testUserId, {
        title: 'New Task',
        description: 'Task description',
        priority: TASK_PRIORITIES.HIGH,
        status: TASK_STATUSES.TODO,
      });

      expect(result).toBeDefined();
      expect(result.title).toBe(testTask.title);
      expect(mockDatabaseConfig.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO tasks'),
        expect.arrayContaining(['New Task', 'Task description', testProjectId])
      );
    });

    it('should throw error for unauthorized access', async () => {
      mockProjectService.userOwnsProject.mockResolvedValue(false);

      await expect(taskService.createTask(testProjectId, testUserId, {
        title: 'New Task',
      })).rejects.toThrow('Unauthorized: Project not found or access denied');
    });
  });

  describe('updateTask', () => {
    it('should update task successfully', async () => {
      mockDatabaseConfig.query
        .mockResolvedValueOnce({ rows: [testTask] }) // Check ownership
        .mockResolvedValueOnce({ rows: [{ ...testTask, title: 'Updated Title' }] }); // Update

      const result = await taskService.updateTask(testTaskId, testUserId, {
        title: 'Updated Title',
      });

      expect(result).toBeDefined();
      expect(result?.title).toBe('Updated Title');
    });

    it('should return null if task not found', async () => {
      mockDatabaseConfig.query.mockResolvedValue({ rows: [] });

      const result = await taskService.updateTask(testTaskId, testUserId, {
        title: 'Updated Title',
      });

      expect(result).toBeNull();
    });
  });

  describe('deleteTask', () => {
    it('should delete task successfully', async () => {
      mockDatabaseConfig.query
        .mockResolvedValueOnce({ rows: [testTask] }) // Check ownership
        .mockResolvedValueOnce({ rowCount: 1 }); // Delete

      const result = await taskService.deleteTask(testTaskId, testUserId);

      expect(result).toBe(true);
    });

    it('should return false if task not found', async () => {
      mockDatabaseConfig.query.mockResolvedValue({ rows: [] });

      const result = await taskService.deleteTask(testTaskId, testUserId);

      expect(result).toBe(false);
    });
  });

  describe('updateTaskStatus', () => {
    it('should update task status', async () => {
      mockDatabaseConfig.query
        .mockResolvedValueOnce({ rows: [testTask] }) // Check ownership
        .mockResolvedValueOnce({ rows: [{ ...testTask, status: TASK_STATUSES.IN_PROGRESS }] }); // Update

      const result = await taskService.updateTaskStatus(testTaskId, testUserId, TASK_STATUSES.IN_PROGRESS);

      expect(result).toBeDefined();
      expect(result?.status).toBe(TASK_STATUSES.IN_PROGRESS);
    });
  });

  describe('assignTask', () => {
    it('should assign task to user', async () => {
      const assigneeId = '880e8400-e29b-41d4-a716-446655440003';
      mockDatabaseConfig.query
        .mockResolvedValueOnce({ rows: [testTask] }) // Check ownership
        .mockResolvedValueOnce({ rows: [{ ...testTask, assignee_id: assigneeId }] }); // Update

      const result = await taskService.assignTask(testTaskId, testUserId, assigneeId);

      expect(result).toBeDefined();
      expect(result?.assignee_id).toBe(assigneeId);
    });

    it('should unassign task', async () => {
      mockDatabaseConfig.query
        .mockResolvedValueOnce({ rows: [testTask] }) // Check ownership
        .mockResolvedValueOnce({ rows: [{ ...testTask, assignee_id: null }] }); // Update

      const result = await taskService.assignTask(testTaskId, testUserId, null);

      expect(result).toBeDefined();
      expect(result?.assignee_id).toBeNull();
    });
  });

  describe('getUserAssignedTasks', () => {
    it('should return tasks assigned to user', async () => {
      mockDatabaseConfig.query.mockResolvedValue({ rows: [testTask] });

      const result = await taskService.getUserAssignedTasks(testUserId);

      expect(result).toHaveLength(1);
      expect(result?.[0]?.assignee_id).toBe(testUserId);
    });

    it('should filter by status', async () => {
      mockDatabaseConfig.query.mockResolvedValue({ rows: [testTask] });

      await taskService.getUserAssignedTasks(testUserId, TASK_STATUSES.TODO);

      expect(mockDatabaseConfig.query).toHaveBeenCalledWith(
        expect.stringContaining('t.status = $2'),
        [testUserId, TASK_STATUSES.TODO]
      );
    });
  });

  describe('getTaskStats', () => {
    beforeEach(() => {
      mockProjectService.userOwnsProject.mockResolvedValue(true);
    });

    it('should return task statistics', async () => {
      mockDatabaseConfig.query.mockResolvedValue({
        rows: [{
          total_tasks: '10',
          todo_tasks: '5',
          in_progress_tasks: '3',
          done_tasks: '2',
          cancelled_tasks: '0',
          low_priority_tasks: '2',
          medium_priority_tasks: '4',
          high_priority_tasks: '3',
          urgent_priority_tasks: '1',
          overdue_tasks: '1',
          due_today: '0',
          due_this_week: '2',
        }],
      });

      const result = await taskService.getTaskStats(testProjectId, testUserId);

      expect(result.total_tasks).toBe(10);
      expect(result.tasks_by_status.todo).toBe(5);
      expect(result.tasks_by_priority[1]).toBe(2); // Low priority
      expect(result.overdue_tasks).toBe(1);
    });

    it('should throw error for unauthorized access', async () => {
      mockProjectService.userOwnsProject.mockResolvedValue(false);

      await expect(taskService.getTaskStats(testProjectId, testUserId))
        .rejects.toThrow('Unauthorized: Project not found or access denied');
    });
  });

  describe('taskExists', () => {
    it('should return true if task exists', async () => {
      mockDatabaseConfig.query.mockResolvedValue({ rows: [{ count: 1 }] });

      const result = await taskService.taskExists(testTaskId);

      expect(result).toBe(true);
    });

    it('should return false if task does not exist', async () => {
      mockDatabaseConfig.query.mockResolvedValue({ rows: [{ count: 0 }] });

      const result = await taskService.taskExists(testTaskId);

      expect(result).toBe(false);
    });
  });
});
