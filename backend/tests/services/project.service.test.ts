/**
 * Project service unit tests
 */

import { projectService } from '../../src/services/project.service.js';

// Mock the database config
jest.mock('../../src/config/database.js');

const testUserId = '550e8400-e29b-41d4-a716-446655440000';
const testProjectId = '660e8400-e29b-41d4-a716-446655440001';

const testProject = {
  id: testProjectId,
  name: 'Test Project',
  description: 'A test project',
  owner_id: testUserId,
  is_archived: false,
  created_at: new Date(),
  updated_at: new Date(),
};

describe('ProjectService', () => {
  let mockDatabaseConfig: any;

  beforeEach(() => {
    // Reset all mocks
    jest.clearAllMocks();

    // Mock database config
    mockDatabaseConfig = {
      query: jest.fn(),
    };

    // Import and mock the database config
    const mockModule = require('../../src/config/database.js');
    mockModule.default = mockDatabaseConfig;
  });

  describe('getUserProjects', () => {
    it('should return user projects excluding archived by default', async () => {
      mockDatabaseConfig.query.mockResolvedValue({ rows: [testProject] });

      const result = await projectService.getUserProjects(testUserId);

      expect(result).toHaveLength(1);
      expect(result?.[0]?.name).toBe(testProject.name);
      expect(mockDatabaseConfig.query).toHaveBeenCalledWith(
        expect.stringContaining('is_archived = false'),
        [testUserId]
      );
    });

    it('should include archived projects when requested', async () => {
      mockDatabaseConfig.query.mockResolvedValue({ rows: [testProject] });

      const result = await projectService.getUserProjects(testUserId, true);

      expect(result).toHaveLength(1);
      expect(mockDatabaseConfig.query).not.toHaveBeenCalledWith(
        expect.stringContaining('is_archived = false'),
        expect.anything()
      );
    });
  });

  describe('getProjectById', () => {
    it('should return project if user owns it', async () => {
      mockDatabaseConfig.query.mockResolvedValue({ rows: [testProject] });

      const result = await projectService.getProjectById(testProjectId, testUserId);

      expect(result).toBeDefined();
      expect(result?.id).toBe(testProjectId);
    });

    it('should return null if project not found', async () => {
      mockDatabaseConfig.query.mockResolvedValue({ rows: [] });

      const result = await projectService.getProjectById(testProjectId, testUserId);

      expect(result).toBeNull();
    });
  });

  describe('createProject', () => {
    it('should create a new project', async () => {
      mockDatabaseConfig.query.mockResolvedValue({ rows: [testProject] });

      const result = await projectService.createProject(testUserId, {
        name: 'New Project',
        description: 'Description',
      });

      expect(result).toBeDefined();
      expect(result.name).toBe(testProject.name);
      expect(mockDatabaseConfig.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO projects'),
        expect.arrayContaining(['New Project', 'Description', testUserId])
      );
    });
  });

  describe('updateProject', () => {
    it('should update project successfully', async () => {
      mockDatabaseConfig.query
        .mockResolvedValueOnce({ rows: [testProject] }) // Check ownership
        .mockResolvedValueOnce({ rows: [{ ...testProject, name: 'Updated Name' }] }); // Update

      const result = await projectService.updateProject(testProjectId, testUserId, {
        name: 'Updated Name',
      });

      expect(result).toBeDefined();
      expect(result?.name).toBe('Updated Name');
    });

    it('should return null if project not owned by user', async () => {
      mockDatabaseConfig.query.mockResolvedValue({ rows: [] });

      const result = await projectService.updateProject(testProjectId, testUserId, {
        name: 'Updated Name',
      });

      expect(result).toBeNull();
    });
  });

  describe('deleteProject', () => {
    it('should soft delete (archive) project by default', async () => {
      mockDatabaseConfig.query
        .mockResolvedValueOnce({ rows: [testProject] }) // Check ownership
        .mockResolvedValueOnce({ rows: [{ ...testProject, is_archived: true }] }); // Archive

      const result = await projectService.deleteProject(testProjectId, testUserId);

      expect(result).toBe(true);
    });

    it('should hard delete when softDelete is false', async () => {
      mockDatabaseConfig.query
        .mockResolvedValueOnce({ rows: [testProject] }) // Check ownership
        .mockResolvedValueOnce({ rowCount: 1 }); // Delete

      const result = await projectService.deleteProject(testProjectId, testUserId, false);

      expect(result).toBe(true);
      expect(mockDatabaseConfig.query).toHaveBeenCalledWith(
        'DELETE FROM projects WHERE id = $1 AND owner_id = $2',
        [testProjectId, testUserId]
      );
    });
  });

  describe('userOwnsProject', () => {
    it('should return true if user owns project', async () => {
      mockDatabaseConfig.query.mockResolvedValue({ rows: [{ count: 1 }] });

      const result = await projectService.userOwnsProject(testProjectId, testUserId);

      expect(result).toBe(true);
    });

    it('should return false if user does not own project', async () => {
      mockDatabaseConfig.query.mockResolvedValue({ rows: [{ count: 0 }] });

      const result = await projectService.userOwnsProject(testProjectId, testUserId);

      expect(result).toBe(false);
    });
  });

  describe('getProjectStats', () => {
    it('should return project statistics', async () => {
      mockDatabaseConfig.query.mockResolvedValue({
        rows: [{
          total_projects: '5',
          active_projects: '3',
          archived_projects: '2',
        }],
      });

      const result = await projectService.getProjectStats(testUserId);

      expect(result.total_projects).toBe(5);
      expect(result.active_projects).toBe(3);
      expect(result.archived_projects).toBe(2);
    });
  });
});
