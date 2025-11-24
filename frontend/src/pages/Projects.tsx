/**
 * Projects Page
 *
 * Main project list page with filtering, sorting, and project management.
 * Displays all user projects in a grid or list layout with create/edit/delete functionality.
 */

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useProjectContext } from '../contexts/ProjectContext';
import MainContent from '../components/layout/MainContent';
import ProjectList, { ProjectFilter, ProjectSort } from '../components/projects/ProjectList';
import ProjectForm from '../components/projects/ProjectForm';
import ConfirmDialog from '../components/common/ConfirmDialog';
import Button from '../components/common/Button';
import type { ProjectResponse } from '../services/project.service';

const Projects: React.FC = () => {
  const navigate = useNavigate();
  const {
    projects,
    isLoading,
    error,
    fetchProjects,
    createProject,
    updateProject,
    archiveProject,
    unarchiveProject,
    deleteProject,
    clearError,
  } = useProjectContext();

  const [filter, setFilter] = useState<ProjectFilter>('active');
  const [sort, setSort] = useState<ProjectSort>('updated-desc');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<ProjectResponse | undefined>();
  const [deletingProject, setDeletingProject] = useState<ProjectResponse | undefined>();
  const [archivingProject, setArchivingProject] = useState<ProjectResponse | undefined>();
  const [formError, setFormError] = useState<string | undefined>();
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch projects on mount
  useEffect(() => {
    fetchProjects(filter === 'all', 1, 100, false);
  }, [fetchProjects, filter]);

  const handleCreateProject = () => {
    setEditingProject(undefined);
    setFormError(undefined);
    setFieldErrors({});
    setIsFormOpen(true);
  };

  const handleEditProject = (projectId: string) => {
    const project = projects.find((p) => p.id === projectId);
    if (project) {
      setEditingProject(project);
      setFormError(undefined);
      setFieldErrors({});
      setIsFormOpen(true);
    }
  };

  const handleArchiveProject = (projectId: string) => {
    const project = projects.find((p) => p.id === projectId);
    if (project) {
      setArchivingProject(project);
    }
  };

  const handleDeleteProject = (projectId: string) => {
    const project = projects.find((p) => p.id === projectId);
    if (project) {
      setDeletingProject(project);
    }
  };

  const handleFormSubmit = async (data: { name: string; description?: string }) => {
    setIsSubmitting(true);
    setFormError(undefined);
    setFieldErrors({});

    try {
      if (editingProject) {
        const result = await updateProject(editingProject.id, data);
        if (result) {
          setIsFormOpen(false);
          setEditingProject(undefined);
          fetchProjects(filter === 'all', 1, 100, true);
        } else {
          setFormError('Failed to update project. Please try again.');
        }
      } else {
        const result = await createProject(data);
        if (result) {
          setIsFormOpen(false);
          navigate(`/projects/${result.id}`);
        } else {
          setFormError('Failed to create project. Please try again.');
        }
      }
    } catch (err: any) {
      if (err.errors && typeof err.errors === 'object') {
        const errors: Record<string, string> = {};
        Object.keys(err.errors).forEach((key) => {
          const errorArray = err.errors[key];
          if (Array.isArray(errorArray) && errorArray.length > 0) {
            errors[key] = errorArray[0];
          }
        });
        setFieldErrors(errors);
      } else {
        setFormError(err.message || 'An error occurred. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmArchive = async () => {
    if (!archivingProject) return;

    setIsSubmitting(true);
    try {
      if (archivingProject.is_archived) {
        await unarchiveProject(archivingProject.id);
      } else {
        await archiveProject(archivingProject.id);
      }
      setArchivingProject(undefined);
      fetchProjects(filter === 'all', 1, 100, true);
    } catch (err: any) {
      setFormError(err.message || 'Failed to update project status. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingProject) return;

    setIsSubmitting(true);
    try {
      const success = await deleteProject(deletingProject.id, true);
      if (success) {
        setDeletingProject(undefined);
        fetchProjects(filter === 'all', 1, 100, true);
      } else {
        setFormError('Failed to delete project. Please try again.');
      }
    } catch (err: any) {
      setFormError(err.message || 'Failed to delete project. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleProjectClick = (projectId: string) => {
    navigate(`/projects/${projectId}`);
  };

  return (
    <MainContent>
      <div className="page-header">
        <h1>Projects</h1>
        <Button variant="primary" onClick={handleCreateProject}>
          Create Project
        </Button>
      </div>

      <div className="project-controls">
        <div className="project-filter">
          <button
            className={`project-filter-button ${filter === 'active' ? 'project-filter-button--active' : ''}`}
            onClick={() => setFilter('active')}
            aria-pressed={filter === 'active'}
          >
            Active
          </button>
          <button
            className={`project-filter-button ${filter === 'archived' ? 'project-filter-button--active' : ''}`}
            onClick={() => setFilter('archived')}
            aria-pressed={filter === 'archived'}
          >
            Archived
          </button>
          <button
            className={`project-filter-button ${filter === 'all' ? 'project-filter-button--active' : ''}`}
            onClick={() => setFilter('all')}
            aria-pressed={filter === 'all'}
          >
            All
          </button>
        </div>

        <div className="project-sort">
          <label htmlFor="project-sort-select" className="project-sort-label">
            Sort by:
          </label>
          <select
            id="project-sort-select"
            className="project-sort-select"
            value={sort}
            onChange={(e) => setSort(e.target.value as ProjectSort)}
          >
            <option value="updated-desc">Recently Updated</option>
            <option value="created-desc">Recently Created</option>
            <option value="name-asc">Name (A-Z)</option>
            <option value="name-desc">Name (Z-A)</option>
          </select>
        </div>
      </div>

      {error && (
        <div className="project-page-error" role="alert">
          <p>{error}</p>
          <Button variant="secondary" size="sm" onClick={clearError}>
            Dismiss
          </Button>
        </div>
      )}

      <ProjectList
        projects={projects}
        isLoading={isLoading}
        error={error || undefined}
        onProjectClick={handleProjectClick}
        onProjectEdit={handleEditProject}
        onProjectArchive={handleArchiveProject}
        onProjectDelete={handleDeleteProject}
        layout="grid"
        filter={filter}
        sort={sort}
        onCreateProject={handleCreateProject}
      />

      <ProjectForm
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingProject(undefined);
          setFormError(undefined);
          setFieldErrors({});
        }}
        onSubmit={handleFormSubmit}
        project={editingProject}
        isLoading={isSubmitting}
        error={formError}
        fieldErrors={fieldErrors}
      />

      <ConfirmDialog
        isOpen={!!archivingProject}
        onClose={() => setArchivingProject(undefined)}
        onConfirm={handleConfirmArchive}
        title={archivingProject?.is_archived ? 'Unarchive Project' : 'Archive Project'}
        message={
          archivingProject?.is_archived
            ? `Are you sure you want to unarchive "${archivingProject.name}"?`
            : `Are you sure you want to archive "${archivingProject?.name}"? Archived projects are hidden from the main view but can be restored.`
        }
        variant="warning"
        confirmText={archivingProject?.is_archived ? 'Unarchive' : 'Archive'}
      />

      <ConfirmDialog
        isOpen={!!deletingProject}
        onClose={() => setDeletingProject(undefined)}
        onConfirm={handleConfirmDelete}
        title="Delete Project"
        message={`Are you sure you want to delete "${deletingProject?.name}"? This action cannot be undone. All tasks in this project will also be deleted.`}
        variant="danger"
        confirmText="Delete"
      />
    </MainContent>
  );
};

export default Projects;
