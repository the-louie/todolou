/**
 * TaskForm Component
 *
 * Create/edit task modal form with all task properties and validation.
 * Handles both creation and editing of tasks.
 */

import React, { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import Input from '../common/Input';
import Select from '../common/Select';
import Button from '../common/Button';
import {
  validateTaskTitle,
  validateTaskDescription,
  validateDeadline,
  validatePriority,
  validateStatus,
} from '../../utils/taskValidation';
import {
  getPriorityOptions,
  getStatusOptions,
  Priority,
  TaskStatus,
} from '../../utils/taskConstants';
import { useAuthContext } from '../../contexts/AuthContext';
import type { TaskResponse, CreateTaskRequest } from '../../services/task.service';

export interface TaskFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateTaskRequest) => Promise<void>;
  task?: TaskResponse;
  projectId: string;
  isLoading?: boolean;
  error?: string;
  fieldErrors?: Record<string, string>;
}

/**
 * TaskForm component for creating and editing tasks
 *
 * @example
 * ```tsx
 * <TaskForm
 *   isOpen={isFormOpen}
 *   onClose={() => setIsFormOpen(false)}
 *   onSubmit={handleSubmit}
 *   projectId={projectId}
 *   task={existingTask}
 *   isLoading={isLoading}
 *   error={error}
 * />
 * ```
 */
const TaskForm: React.FC<TaskFormProps> = ({
  isOpen,
  onClose,
  onSubmit,
  task,
  projectId,
  isLoading = false,
  error,
  fieldErrors = {},
}) => {
  const { user } = useAuthContext();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<Priority>(Priority.Medium);
  const [status, setStatus] = useState<TaskStatus>(TaskStatus.Todo);
  const [deadline, setDeadline] = useState('');
  const [assigneeId, setAssigneeId] = useState<string>('');

  const [titleError, setTitleError] = useState<string | undefined>();
  const [descriptionError, setDescriptionError] = useState<string | undefined>();
  const [deadlineError, setDeadlineError] = useState<string | undefined>();
  const [priorityError, setPriorityError] = useState<string | undefined>();
  const [statusError, setStatusError] = useState<string | undefined>();
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const isEditMode = !!task;

  // Reset form when modal opens/closes or task changes
  useEffect(() => {
    if (isOpen) {
      if (task) {
        setTitle(task.title);
        setDescription(task.description || '');
        setPriority(task.priority as Priority);
        setStatus(task.status as TaskStatus);
        setDeadline(task.deadline ? formatDateTimeLocal(task.deadline) : '');
        setAssigneeId(task.assignee_id || '');
      } else {
        setTitle('');
        setDescription('');
        setPriority(Priority.Medium);
        setStatus(TaskStatus.Todo);
        setDeadline('');
        setAssigneeId('');
      }
      setTitleError(undefined);
      setDescriptionError(undefined);
      setDeadlineError(undefined);
      setPriorityError(undefined);
      setStatusError(undefined);
      setTouched({});
    }
  }, [isOpen, task]);

  // Update field errors from API
  useEffect(() => {
    if (fieldErrors.title) setTitleError(fieldErrors.title);
    if (fieldErrors.description) setDescriptionError(fieldErrors.description);
    if (fieldErrors.deadline) setDeadlineError(fieldErrors.deadline);
    if (fieldErrors.priority) setPriorityError(fieldErrors.priority);
    if (fieldErrors.status) setStatusError(fieldErrors.status);
  }, [fieldErrors]);

  // Convert ISO date string to datetime-local format
  const formatDateTimeLocal = (isoString: string): string => {
    const date = new Date(isoString);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  };

  // Convert datetime-local format to ISO string
  const formatToISO = (dateTimeLocal: string): string => {
    if (!dateTimeLocal) return '';
    const date = new Date(dateTimeLocal);
    return date.toISOString();
  };

  const validateField = (fieldName: string, value: any) => {
    if (fieldName === 'title') {
      const result = validateTaskTitle(value);
      setTitleError(result.error);
      return result.isValid;
    }
    if (fieldName === 'description') {
      const result = validateTaskDescription(value);
      setDescriptionError(result.error);
      return result.isValid;
    }
    if (fieldName === 'deadline') {
      const result = validateDeadline(value ? formatToISO(value) : '', false);
      setDeadlineError(result.error);
      return result.isValid;
    }
    if (fieldName === 'priority') {
      const result = validatePriority(value);
      setPriorityError(result.error);
      return result.isValid;
    }
    if (fieldName === 'status') {
      const result = validateStatus(value);
      setStatusError(result.error);
      return result.isValid;
    }
    return true;
  };

  const handleBlur = (fieldName: string) => {
    setTouched((prev) => ({ ...prev, [fieldName]: true }));
    if (fieldName === 'title') {
      validateField('title', title);
    } else if (fieldName === 'description') {
      validateField('description', description);
    } else if (fieldName === 'deadline') {
      validateField('deadline', deadline);
    } else if (fieldName === 'priority') {
      validateField('priority', priority);
    } else if (fieldName === 'status') {
      validateField('status', status);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Mark all fields as touched
    setTouched({
      title: true,
      description: true,
      deadline: true,
      priority: true,
      status: true,
    });

    // Validate all fields
    const isTitleValid = validateField('title', title);
    const isDescriptionValid = validateField('description', description);
    const isDeadlineValid = validateField('deadline', deadline);
    const isPriorityValid = validateField('priority', priority);
    const isStatusValid = validateField('status', status);

    if (
      !isTitleValid ||
      !isDescriptionValid ||
      !isDeadlineValid ||
      !isPriorityValid ||
      !isStatusValid
    ) {
      return;
    }

    // Clear previous errors
    setTitleError(undefined);
    setDescriptionError(undefined);
    setDeadlineError(undefined);
    setPriorityError(undefined);
    setStatusError(undefined);

    // Prepare task data
    const taskData: CreateTaskRequest = {
      title: title.trim(),
      description: description.trim() || undefined,
      priority,
      status,
      deadline: deadline ? formatToISO(deadline) : undefined,
      assignee_id: assigneeId && assigneeId !== 'unassigned' ? assigneeId : undefined,
    };

    // Submit form
    await onSubmit(taskData);
  };

  const isFormValid =
    title.trim().length > 0 &&
    !titleError &&
    !descriptionError &&
    !deadlineError &&
    !priorityError &&
    !statusError;

  const assigneeOptions = [
    { value: 'unassigned', label: 'Unassigned' },
    ...(user ? [{ value: user.id, label: 'Me' }] : []),
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditMode ? 'Edit Task' : 'Create New Task'}
      size="md"
    >
      <form className="task-form" onSubmit={handleSubmit} noValidate>
        {error && (
          <div className="task-form-error" role="alert">
            {error}
          </div>
        )}

        <div className="task-form-field">
          <Input
            type="text"
            label="Task Title"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (touched.title) {
                validateField('title', e.target.value);
              }
            }}
            onBlur={() => handleBlur('title')}
            error={touched.title ? titleError : undefined}
            placeholder="Enter task title"
            required
            fullWidth
            disabled={isLoading}
            autoComplete="off"
            aria-label="Task title"
            autoFocus
          />
        </div>

        <div className="task-form-field">
          <Input
            as="textarea"
            label="Description"
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              if (touched.description) {
                validateField('description', e.target.value);
              }
            }}
            onBlur={() => handleBlur('description')}
            error={touched.description ? descriptionError : undefined}
            placeholder="Enter task description (optional)"
            fullWidth
            disabled={isLoading}
            rows={4}
            aria-label="Task description"
          />
        </div>

        <div className="task-form-row">
          <div className="task-form-field">
            <Select
              label="Priority"
              value={priority}
              onChange={(value) => {
                setPriority(value as Priority);
                if (touched.priority) {
                  validateField('priority', value);
                }
              }}
              onBlur={() => handleBlur('priority')}
              options={getPriorityOptions()}
              error={touched.priority ? priorityError : undefined}
              required
              fullWidth
              disabled={isLoading}
            />
          </div>

          <div className="task-form-field">
            <Select
              label="Status"
              value={status}
              onChange={(value) => {
                setStatus(value as TaskStatus);
                if (touched.status) {
                  validateField('status', value);
                }
              }}
              onBlur={() => handleBlur('status')}
              options={getStatusOptions()}
              error={touched.status ? statusError : undefined}
              required
              fullWidth
              disabled={isLoading}
            />
          </div>
        </div>

        <div className="task-form-row">
          <div className="task-form-field">
            <Input
              type="datetime-local"
              label="Deadline"
              value={deadline}
              onChange={(e) => {
                setDeadline(e.target.value);
                if (touched.deadline) {
                  validateField('deadline', e.target.value);
                }
              }}
              onBlur={() => handleBlur('deadline')}
              error={touched.deadline ? deadlineError : undefined}
              placeholder="Select deadline"
              fullWidth
              disabled={isLoading}
              aria-label="Task deadline"
            />
          </div>

          <div className="task-form-field">
            <Select
              label="Assignee"
              value={assigneeId || 'unassigned'}
              onChange={(value) => setAssigneeId(value as string)}
              options={assigneeOptions}
              placeholder="Unassigned"
              fullWidth
              disabled={isLoading}
            />
          </div>
        </div>

        <div className="task-form-actions">
          <Button type="button" variant="secondary" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            loading={isLoading}
            disabled={!isFormValid || isLoading}
          >
            {isEditMode ? 'Save Changes' : 'Create Task'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default TaskForm;

