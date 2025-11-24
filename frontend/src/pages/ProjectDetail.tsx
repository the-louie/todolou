/**
 * Project Detail Page
 *
 * Detailed view of a single project with project information, statistics,
 * and task list placeholder (to be implemented in TD-009).
 */

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useProjectContext } from '../contexts/ProjectContext';
import MainContent from '../components/layout/MainContent';
import ProjectHeader from '../components/projects/ProjectHeader';
import ProjectForm from '../components/projects/ProjectForm';
import ProjectStats from '../components/projects/ProjectStats';
import ConfirmDialog from '../components/common/ConfirmDialog';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import type { ProjectResponse } from '../services/project.service';

const ProjectDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    currentProject,
    isLoading,
    error,
    fetchProjectById,
    updateProject,
    archiveProject,
    unarchiveProject,
    deleteProject,
    clearError,
  } = useProjectContext();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [deletingProject, setDeletingProject] = useState<ProjectResponse | undefined>();
  const [archivingProject, setArchivingProject] = useState<ProjectResponse | undefined>();
  const [formError, setFormError] = useState<string | undefined>();
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [projectNotFound, setProjectNotFound] = useState(false);

  // Fetch project on mount
  useEffect(() => {
    if (id) {
      fetchProjectById(id).then((project) => {
        if (!project) {
          setProjectNotFound(true);
        }
      });
    }
  }, [id, fetchProjectById]);

  const handleEdit = () => {
    if (currentProject) {
      setFormError(undefined);
      setFieldErrors({});
      setIsFormOpen(true);
    }
  };

  const handleArchive = () => {
    if (currentProject) {
      setArchivingProject(currentProject);
    }
  };

  const handleDelete = () => {
    if (currentProject) {
      setDeletingProject(currentProject);
    }
  };

  const handleFormSubmit = async (data: { name: string; description?: string }) => {
    if (!currentProject) return;

    setIsSubmitting(true);
    setFormError(undefined);
    setFieldErrors({});

    try {
      const result = await updateProject(currentProject.id, data);
      if (result) {
        setIsFormOpen(false);
        if (id) {
          fetchProjectById(id);
        }
      } else {
        setFormError('Failed to update project. Please try again.');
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
      if (id) {
        await fetchProjectById(id, true);
      }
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
        navigate('/projects');
      } else {
        setFormError('Failed to delete project. Please try again.');
      }
    } catch (err: any) {
      setFormError(err.message || 'Failed to delete project. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading && !currentProject) {
    return (
      <MainContent>
        <div className="project-detail-loading" aria-label="Loading project">
          <p>Loading project...</p>
        </div>
      </MainContent>
    );
  }

  if (projectNotFound || (error && !currentProject)) {
    return (
      <MainContent>
        <div className="project-detail-error" role="alert">
          <h2>Project Not Found</h2>
          <p>The project you're looking for doesn't exist or you don't have access to it.</p>
          <Button variant="primary" onClick={() => navigate('/projects')}>
            Back to Projects
          </Button>
        </div>
      </MainContent>
    );
  }

  if (!currentProject) {
    return null;
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <MainContent>
      <ProjectHeader
        project={currentProject}
        onEdit={handleEdit}
        onArchive={handleArchive}
        onDelete={handleDelete}
      />

      {error && (
        <div className="project-detail-error" role="alert">
          <p>{error}</p>
          <Button variant="secondary" size="sm" onClick={clearError}>
            Dismiss
          </Button>
        </div>
      )}

      {formError && (
        <div className="project-detail-error" role="alert">
          <p>{formError}</p>
        </div>
      )}

      <div className="project-detail-content">
        <Card title="Project Information" className="project-info-card">
          <div className="project-info-grid">
            <div className="project-info-item">
              <span className="project-info-label">Created</span>
              <span className="project-info-value">{formatDate(currentProject.created_at)}</span>
            </div>
            {currentProject.updated_at !== currentProject.created_at && (
              <div className="project-info-item">
                <span className="project-info-label">Last Updated</span>
                <span className="project-info-value">{formatDate(currentProject.updated_at)}</span>
              </div>
            )}
            <div className="project-info-item">
              <span className="project-info-label">Status</span>
              <span className="project-info-value">
                {currentProject.is_archived ? (
                  <span className="project-status-badge project-status-badge--archived">Archived</span>
                ) : (
                  <span className="project-status-badge project-status-badge--active">Active</span>
                )}
              </span>
            </div>
          </div>
        </Card>

        <Card title="Statistics" className="project-stats-card">
          <ProjectStats stats={null} compact={false} />
          <p className="project-stats-note">
            Task statistics will be available once tasks are added to this project.
          </p>
        </Card>

        <Card title="Tasks" className="project-tasks-card">
          <div className="project-tasks-placeholder">
            <p>Task management will be implemented in TD-009.</p>
            <p>You'll be able to create, edit, and manage tasks within this project.</p>
          </div>
        </Card>
      </div>

      <ProjectForm
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setFormError(undefined);
          setFieldErrors({});
        }}
        onSubmit={handleFormSubmit}
        project={currentProject}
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

export default ProjectDetail;
