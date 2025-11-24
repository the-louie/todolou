/**
 * ProjectForm Component
 *
 * Create/edit project modal form with validation.
 * Handles both creation and editing of projects.
 */

import React, { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import Input from '../common/Input';
import Button from '../common/Button';
import { validateRequired, validateMaxLength } from '../../utils/validation';
import type { ProjectResponse } from '../../services/project.service';

export interface ProjectFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: { name: string; description?: string }) => Promise<void>;
  project?: ProjectResponse;
  isLoading?: boolean;
  error?: string;
  fieldErrors?: Record<string, string>;
}

/**
 * ProjectForm component for creating and editing projects
 *
 * @example
 * ```tsx
 * <ProjectForm
 *   isOpen={isFormOpen}
 *   onClose={() => setIsFormOpen(false)}
 *   onSubmit={handleSubmit}
 *   project={existingProject}
 *   isLoading={isLoading}
 *   error={error}
 * />
 * ```
 */
const ProjectForm: React.FC<ProjectFormProps> = ({
  isOpen,
  onClose,
  onSubmit,
  project,
  isLoading = false,
  error,
  fieldErrors = {},
}) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [nameError, setNameError] = useState<string | undefined>();
  const [descriptionError, setDescriptionError] = useState<string | undefined>();
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const isEditMode = !!project;

  // Reset form when modal opens/closes or project changes
  useEffect(() => {
    if (isOpen) {
      if (project) {
        setName(project.name);
        setDescription(project.description || '');
      } else {
        setName('');
        setDescription('');
      }
      setNameError(undefined);
      setDescriptionError(undefined);
      setTouched({});
    }
  }, [isOpen, project]);

  // Update field errors from API
  useEffect(() => {
    if (fieldErrors.name) setNameError(fieldErrors.name);
    if (fieldErrors.description) setDescriptionError(fieldErrors.description);
  }, [fieldErrors]);

  const validateField = (fieldName: string, value: string) => {
    if (fieldName === 'name') {
      const trimmed = value.trim();
      const requiredResult = validateRequired(trimmed, 'Project name');
      if (!requiredResult.isValid) {
        setNameError(requiredResult.error);
        return false;
      }
      const lengthResult = validateMaxLength(trimmed, 255, 'Project name');
      if (!lengthResult.isValid) {
        setNameError(lengthResult.error);
        return false;
      }
      setNameError(undefined);
      return true;
    }
    if (fieldName === 'description') {
      if (value.trim().length > 0) {
        const lengthResult = validateMaxLength(value.trim(), 1000, 'Description');
        if (!lengthResult.isValid) {
          setDescriptionError(lengthResult.error);
          return false;
        }
      }
      setDescriptionError(undefined);
      return true;
    }
    return true;
  };

  const handleBlur = (fieldName: string) => {
    setTouched((prev) => ({ ...prev, [fieldName]: true }));
    if (fieldName === 'name') {
      validateField('name', name);
    } else if (fieldName === 'description') {
      validateField('description', description);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Mark all fields as touched
    setTouched({ name: true, description: true });

    // Validate all fields
    const isNameValid = validateField('name', name);
    const isDescriptionValid = validateField('description', description);

    if (!isNameValid || !isDescriptionValid) {
      return;
    }

    // Clear previous errors
    setNameError(undefined);
    setDescriptionError(undefined);

    // Submit form
    await onSubmit({
      name: name.trim(),
      description: description.trim() || undefined,
    });
  };

  const isFormValid = name.trim().length > 0 && !nameError && !descriptionError;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditMode ? 'Edit Project' : 'Create New Project'}
      size="md"
    >
      <form className="project-form" onSubmit={handleSubmit} noValidate>
        {error && (
          <div className="project-form-error" role="alert">
            {error}
          </div>
        )}

        <div className="project-form-field">
          <Input
            type="text"
            label="Project Name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (touched.name) {
                validateField('name', e.target.value);
              }
            }}
            onBlur={() => handleBlur('name')}
            error={touched.name ? nameError : undefined}
            placeholder="Enter project name"
            required
            fullWidth
            disabled={isLoading}
            autoComplete="off"
            aria-label="Project name"
            autoFocus
          />
        </div>

        <div className="project-form-field">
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
            placeholder="Enter project description (optional)"
            fullWidth
            disabled={isLoading}
            rows={4}
            aria-label="Project description"
          />
        </div>

        <div className="project-form-actions">
          <Button type="button" variant="secondary" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            loading={isLoading}
            disabled={!isFormValid || isLoading}
          >
            {isEditMode ? 'Save Changes' : 'Create Project'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default ProjectForm;

