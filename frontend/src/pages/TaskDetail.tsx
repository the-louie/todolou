/**
 * Task Detail Page
 *
 * Detailed view of a single task with all task properties, actions, and navigation.
 */

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useTasks } from '../hooks/useTasks';
import { useProjectContext } from '../contexts/ProjectContext';
import MainContent from '../components/layout/MainContent';
import Breadcrumb from '../components/common/Breadcrumb';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import TaskForm from '../components/tasks/TaskForm';
import ConfirmDialog from '../components/common/ConfirmDialog';
import {
  getPriorityLabel,
  getPriorityColor,
  getStatusLabel,
  getStatusColor,
  formatDeadline,
  calculateDeadlineUrgency,
} from '../utils/taskConstants';
import type { CreateTaskRequest } from '../services/task.service';

const TaskDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    currentTask,
    isLoading,
    error,
    fetchTaskById,
    updateTask,
    deleteTask,
    updateTaskStatus,
    clearError,
  } = useTasks();
  const { currentProject, fetchProjectById } = useProjectContext();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [formError, setFormError] = useState<string | undefined>();
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [taskNotFound, setTaskNotFound] = useState(false);

  // Fetch task on mount
  useEffect(() => {
    if (id) {
      fetchTaskById(id).then((task) => {
        if (!task) {
          setTaskNotFound(true);
        } else if (task.project_id && !currentProject) {
          // Fetch project if not already loaded
          fetchProjectById(task.project_id);
        }
      });
    }
  }, [id, fetchTaskById, fetchProjectById, currentProject]);

  const handleEdit = () => {
    if (currentTask) {
      setFormError(undefined);
      setFieldErrors({});
      setIsFormOpen(true);
    }
  };

  const handleDelete = () => {
    if (currentTask) {
      setIsDeleting(true);
    }
  };

  const handleFormSubmit = async (data: CreateTaskRequest) => {
    if (!currentTask) return;

    setIsSubmitting(true);
    setFormError(undefined);
    setFieldErrors({});

    try {
      const result = await updateTask(currentTask.id, data);
      if (result) {
        setIsFormOpen(false);
        if (id) {
          await fetchTaskById(id);
        }
      } else {
        setFormError('Failed to update task. Please try again.');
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

  const handleConfirmDelete = async () => {
    if (!currentTask) return;

    setIsSubmitting(true);
    try {
      const success = await deleteTask(currentTask.id);
      if (success) {
        navigate(currentTask.project_id ? `/projects/${currentTask.project_id}` : '/projects');
      } else {
        setFormError('Failed to delete task. Please try again.');
      }
    } catch (err: any) {
      setFormError(err.message || 'Failed to delete task. Please try again.');
    } finally {
      setIsSubmitting(false);
      setIsDeleting(false);
    }
  };

  const handleStatusChange = async (status: string) => {
    if (!currentTask) return;

    setIsSubmitting(true);
    try {
      await updateTaskStatus(currentTask.id, status);
      if (id) {
        await fetchTaskById(id);
      }
    } catch (err: any) {
      setFormError(err.message || 'Failed to update task status. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading && !currentTask) {
    return (
      <MainContent>
        <div className="task-detail-loading" aria-label="Loading task">
          <p>Loading task...</p>
        </div>
      </MainContent>
    );
  }

  if (taskNotFound || (error && !currentTask)) {
    return (
      <MainContent>
        <div className="task-detail-error" role="alert">
          <h2>Task Not Found</h2>
          <p>The task you're looking for doesn't exist or you don't have access to it.</p>
          <Button variant="primary" onClick={() => navigate('/projects')}>
            Back to Projects
          </Button>
        </div>
      </MainContent>
    );
  }

  if (!currentTask) {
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

  const priorityColor = getPriorityColor(currentTask.priority);
  const statusColor = getStatusColor(currentTask.status);
  const deadlineUrgency = calculateDeadlineUrgency(currentTask.deadline);

  const breadcrumbItems = [
    { label: 'Dashboard', to: '/dashboard' },
    { label: 'Projects', to: '/projects' },
    ...(currentProject
      ? [{ label: currentProject.name, to: `/projects/${currentProject.id}` }]
      : []),
    { label: currentTask.title, to: `/tasks/${currentTask.id}` },
  ];

  return (
    <MainContent>
      <Breadcrumb items={breadcrumbItems} />

      {error && (
        <div className="task-detail-error" role="alert">
          <p>{error}</p>
          <Button variant="secondary" size="sm" onClick={clearError}>
            Dismiss
          </Button>
        </div>
      )}

      {formError && (
        <div className="task-detail-error" role="alert">
          <p>{formError}</p>
        </div>
      )}

      <div className="task-detail-header">
        <div className="task-detail-title-section">
          <h1 className="task-detail-title">{currentTask.title}</h1>
          <div className="task-detail-badges">
            <span
              className="task-priority"
              style={{ '--priority-color': priorityColor } as React.CSSProperties}
              title={`Priority: ${getPriorityLabel(currentTask.priority)}`}
            >
              <span className="task-priority-indicator" />
              <span className="task-priority-label">{getPriorityLabel(currentTask.priority)}</span>
            </span>
            <span
              className="task-status"
              style={{ '--status-color': statusColor } as React.CSSProperties}
              title={`Status: ${getStatusLabel(currentTask.status)}`}
            >
              {getStatusLabel(currentTask.status)}
            </span>
          </div>
        </div>
        <div className="task-detail-actions">
          <Button variant="secondary" onClick={handleEdit} disabled={isSubmitting}>
            Edit
          </Button>
          <Button variant="danger" onClick={handleDelete} disabled={isSubmitting}>
            Delete
          </Button>
          {currentTask.project_id && (
            <Link to={`/projects/${currentTask.project_id}`}>
              <Button variant="secondary">Back to Project</Button>
            </Link>
          )}
        </div>
      </div>

      <div className="task-detail-content">
        <Card title="Task Information" className="task-info-card">
          {currentTask.description && (
            <div className="task-info-section">
              <h3 className="task-info-label">Description</h3>
              <p className="task-info-value task-description">{currentTask.description}</p>
            </div>
          )}

          <div className="task-info-grid">
            <div className="task-info-item">
              <span className="task-info-label">Priority</span>
              <span
                className="task-info-value"
                style={{ '--priority-color': priorityColor } as React.CSSProperties}
              >
                <span className="task-priority-indicator" />
                {getPriorityLabel(currentTask.priority)}
              </span>
            </div>

            <div className="task-info-item">
              <span className="task-info-label">Status</span>
              <span
                className="task-info-value"
                style={{ '--status-color': statusColor } as React.CSSProperties}
              >
                {getStatusLabel(currentTask.status)}
              </span>
            </div>

            {currentTask.deadline && (
              <div className="task-info-item">
                <span className="task-info-label">Deadline</span>
                <span
                  className={`task-info-value task-deadline task-deadline--${deadlineUrgency || 'on-time'}`}
                >
                  {formatDeadline(currentTask.deadline)}
                </span>
              </div>
            )}

            {currentTask.assignee_id && (
              <div className="task-info-item">
                <span className="task-info-label">Assignee</span>
                <span className="task-info-value">
                  {currentTask.assignee_id === 'me' ? 'Me' : 'Assigned'}
                </span>
              </div>
            )}
          </div>
        </Card>

        <Card title="Metadata" className="task-metadata-card">
          <div className="task-info-grid">
            <div className="task-info-item">
              <span className="task-info-label">Created</span>
              <span className="task-info-value">{formatDate(currentTask.created_at)}</span>
            </div>
            {currentTask.updated_at !== currentTask.created_at && (
              <div className="task-info-item">
                <span className="task-info-label">Last Updated</span>
                <span className="task-info-value">{formatDate(currentTask.updated_at)}</span>
              </div>
            )}
          </div>
        </Card>
      </div>

      <TaskForm
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setFormError(undefined);
          setFieldErrors({});
        }}
        onSubmit={handleFormSubmit}
        task={currentTask}
        projectId={currentTask.project_id}
        isLoading={isSubmitting}
        error={formError}
        fieldErrors={fieldErrors}
      />

      <ConfirmDialog
        isOpen={isDeleting}
        onClose={() => setIsDeleting(false)}
        onConfirm={handleConfirmDelete}
        title="Delete Task"
        message="Are you sure you want to delete this task? This action cannot be undone."
        variant="danger"
        confirmText="Delete"
      />
    </MainContent>
  );
};

export default TaskDetail;
