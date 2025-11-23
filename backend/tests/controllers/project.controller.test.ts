/**
 * Project controller integration tests
 */

import request from 'supertest';
import express from 'express';
import { projectService } from '../../src/services/project.service.js';
import projectRoutes from '../../src/routes/project.routes.js';
import { authenticateToken } from '../../src/middleware/auth.middleware.js';
import { createTestUser, createTestProject, createTestProjectSerialized } from '../factories.js';

// Mock services and middleware
jest.mock('../../src/services/project.service.js');
jest.mock('../../src/middleware/auth.middleware.js');

const mockProjectService = projectService as jest.Mocked<typeof projectService>;
const mockAuthenticateToken = authenticateToken as jest.MockedFunction<typeof authenticateToken>;

describe('Project Controller Integration Tests', () => {
  let app: express.Application;

  const testUser = createTestUser();
  const testProject = createTestProject();
  const testProjectSerialized = createTestProjectSerialized();

  beforeEach(() => {
    // Reset all mocks
    jest.clearAllMocks();

    // Mock authentication middleware to attach user
    mockAuthenticateToken.mockImplementation(async (req: any, res, next) => {
      req.user = testUser;
      next();
    });

    // Create Express app for testing
    app = express();
    app.use(express.json());

    app.use('/api/projects', projectRoutes);
  });

  describe('GET /api/projects', () => {
    it('should return user projects', async () => {
      mockProjectService.getUserProjects.mockResolvedValue([testProject]);

      const response = await request(app).get('/api/projects').expect(200);

      expect(response.body).toHaveProperty('projects');
      expect(response.body.projects).toHaveLength(1);
      expect(response.body.projects[0]).toEqual(testProjectSerialized);
      expect(response.body.projects[0].name).toBe(testProject.name);
      expect(mockProjectService.getUserProjects).toHaveBeenCalledWith(testUser.id, false);
    });

    it('should include archived projects when requested', async () => {
      mockProjectService.getUserProjects.mockResolvedValue([testProject]);

      const response = await request(app).get('/api/projects?includeArchived=true').expect(200);

      expect(mockProjectService.getUserProjects).toHaveBeenCalledWith(testUser.id, true);
    });

    it('should use paginated version when page parameter provided', async () => {
      const mockPaginatedResult = {
        projects: [testProject],
        total: 1,
        page: 2,
        limit: 20,
      };
      mockProjectService.getUserProjectsPaginated.mockResolvedValue(mockPaginatedResult);

      const response = await request(app).get('/api/projects?page=2').expect(200);

      expect(mockProjectService.getUserProjectsPaginated).toHaveBeenCalledWith(
        testUser.id,
        2,
        20,
        false
      );
    });
  });

  describe('GET /api/projects/:id', () => {
    it('should return project by ID', async () => {
      mockProjectService.getProjectById.mockResolvedValue(testProject);

      const response = await request(app).get(`/api/projects/${testProject.id}`).expect(200);

      expect(response.body.name).toBe(testProject.name);
      expect(mockProjectService.getProjectById).toHaveBeenCalledWith(testProject.id, testUser.id);
    });

    it('should return 404 for non-existent project', async () => {
      mockProjectService.getProjectById.mockResolvedValue(null);

      const response = await request(app).get(`/api/projects/${testProject.id}`).expect(404);

      expect(response.body.error).toBe('NotFound');
      expect(response.body.message).toBe('Project not found');
    });
  });

  describe('POST /api/projects', () => {
    const validProjectData = {
      name: 'New Project',
      description: 'Project description',
    };

    it('should create a new project', async () => {
      mockProjectService.createProject.mockResolvedValue(testProject);

      const response = await request(app).post('/api/projects').send(validProjectData).expect(201);

      expect(response.body.message).toBe('Project created successfully');
      expect(response.body.data.name).toBe(testProject.name);
      expect(mockProjectService.createProject).toHaveBeenCalledWith(testUser.id, validProjectData);
    });

    it('should return 400 for missing name', async () => {
      const response = await request(app)
        .post('/api/projects')
        .send({ description: 'No name provided' })
        .expect(400);

      expect(response.body.error).toBe('ValidationError');
      expect(response.body.errors).toContainEqual(
        expect.objectContaining({ field: 'name', message: 'Project name is required' })
      );
    });
  });

  describe('PUT /api/projects/:id', () => {
    const updateData = {
      name: 'Updated Project Name',
      description: 'Updated description',
    };

    it('should update project successfully', async () => {
      const updatedProject = { ...testProject, ...updateData };
      mockProjectService.updateProject.mockResolvedValue(updatedProject);

      const response = await request(app)
        .put(`/api/projects/${testProject.id}`)
        .send(updateData)
        .expect(200);

      expect(response.body.message).toBe('Project updated successfully');
      expect(response.body.data.name).toBe(updateData.name);
      expect(mockProjectService.updateProject).toHaveBeenCalledWith(
        testProject.id,
        testUser.id,
        updateData
      );
    });

    it('should return 404 for non-existent project', async () => {
      mockProjectService.updateProject.mockResolvedValue(null);

      const response = await request(app)
        .put(`/api/projects/${testProject.id}`)
        .send(updateData)
        .expect(404);

      expect(response.body.error).toBe('NotFound');
      expect(response.body.message).toBe('Project not found or access denied');
    });
  });

  describe('DELETE /api/projects/:id', () => {
    it('should delete project successfully', async () => {
      mockProjectService.deleteProject.mockResolvedValue(true);

      const response = await request(app).delete(`/api/projects/${testProject.id}`).expect(200);

      expect(response.body.message).toBe('Project archived successfully');
      expect(mockProjectService.deleteProject).toHaveBeenCalledWith(
        testProject.id,
        testUser.id,
        true
      );
    });

    it('should hard delete when softDelete=false', async () => {
      mockProjectService.deleteProject.mockResolvedValue(true);

      const response = await request(app)
        .delete(`/api/projects/${testProject.id}?softDelete=false`)
        .expect(200);

      expect(response.body.message).toBe('Project deleted successfully');
      expect(mockProjectService.deleteProject).toHaveBeenCalledWith(
        testProject.id,
        testUser.id,
        false
      );
    });

    it('should return 404 for non-existent project', async () => {
      mockProjectService.deleteProject.mockResolvedValue(false);

      const response = await request(app).delete(`/api/projects/${testProject.id}`).expect(404);

      expect(response.body.error).toBe('NotFound');
      expect(response.body.message).toBe('Project not found or access denied');
    });
  });

  describe('PUT /api/projects/:id/archive', () => {
    it('should archive project successfully', async () => {
      const archivedProject = { ...testProject, is_archived: true };
      mockProjectService.setProjectArchived.mockResolvedValue(archivedProject);

      const response = await request(app)
        .put(`/api/projects/${testProject.id}/archive`)
        .expect(200);

      expect(response.body.message).toBe('Project archived successfully');
      expect(response.body.data.is_archived).toBe(true);
      expect(mockProjectService.setProjectArchived).toHaveBeenCalledWith(
        testProject.id,
        testUser.id,
        true
      );
    });
  });

  describe('PUT /api/projects/:id/unarchive', () => {
    it('should unarchive project successfully', async () => {
      const unarchivedProject = { ...testProject, is_archived: false };
      mockProjectService.setProjectArchived.mockResolvedValue(unarchivedProject);

      const response = await request(app)
        .put(`/api/projects/${testProject.id}/unarchive`)
        .expect(200);

      expect(response.body.message).toBe('Project unarchived successfully');
      expect(response.body.data.is_archived).toBe(false);
      expect(mockProjectService.setProjectArchived).toHaveBeenCalledWith(
        testProject.id,
        testUser.id,
        false
      );
    });
  });

  describe('GET /api/projects/stats', () => {
    it('should return project statistics', async () => {
      const mockStats = {
        total_projects: 5,
        active_projects: 3,
        archived_projects: 2,
        total_tasks: 25,
        completed_tasks: 15,
      };
      mockProjectService.getProjectStats.mockResolvedValue(mockStats);

      const response = await request(app).get('/api/projects/stats').expect(200);

      expect(response.body.message).toBe('Project statistics retrieved successfully');
      expect(response.body.data).toEqual(mockStats);
      expect(mockProjectService.getProjectStats).toHaveBeenCalledWith(testUser.id);
    });
  });
});
