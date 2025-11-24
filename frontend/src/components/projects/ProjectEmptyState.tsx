/**
 * ProjectEmptyState Component
 *
 * Empty state display when no projects exist.
 * Encourages users to create their first project.
 */

import React from 'react';
import Button from '../common/Button';

export interface ProjectEmptyStateProps {
  onCreateProject?: () => void;
  className?: string;
}

/**
 * ProjectEmptyState component for empty project lists
 *
 * @example
 * ```tsx
 * <ProjectEmptyState onCreateProject={() => setIsFormOpen(true)} />
 * ```
 */
const ProjectEmptyState: React.FC<ProjectEmptyStateProps> = ({ onCreateProject, className = '' }) => {
  return (
    <div className={`project-empty-state ${className}`}>
      <div className="project-empty-state-icon" aria-hidden="true">
        📁
      </div>
      <h2 className="project-empty-state-title">No projects yet</h2>
      <p className="project-empty-state-message">
        Get started by creating your first project. Projects help you organize and manage your tasks.
      </p>
      {onCreateProject && (
        <Button variant="primary" size="lg" onClick={onCreateProject}>
          Create Your First Project
        </Button>
      )}
    </div>
  );
};

export default ProjectEmptyState;

