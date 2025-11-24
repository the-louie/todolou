/**
 * ProjectHeader Component
 *
 * Project-specific navigation header with breadcrumbs and actions.
 * Displays project title, breadcrumb navigation, and quick actions.
 */

import React from 'react';
import { Link } from 'react-router-dom';
import type { ProjectResponse } from '../../services/project.service';
import Breadcrumb from '../common/Breadcrumb';
import Button from '../common/Button';

export interface ProjectHeaderProps {
  project: ProjectResponse;
  onEdit?: () => void;
  onArchive?: () => void;
  onDelete?: () => void;
  showStats?: boolean;
  className?: string;
}

/**
 * ProjectHeader component for project detail pages
 *
 * @example
 * ```tsx
 * <ProjectHeader
 *   project={project}
 *   onEdit={handleEdit}
 *   onArchive={handleArchive}
 *   onDelete={handleDelete}
 * />
 * ```
 */
const ProjectHeader: React.FC<ProjectHeaderProps> = ({
  project,
  onEdit,
  onArchive,
  onDelete,
  showStats = false,
  className = '',
}) => {
  const breadcrumbItems = [
    { label: 'Dashboard', path: '/dashboard' },
    { label: 'Projects', path: '/projects' },
    { label: project.name },
  ];

  return (
    <div className={`project-header ${className}`}>
      <Breadcrumb items={breadcrumbItems} className="project-header-breadcrumb" />
      <div className="project-header-content">
        <div className="project-header-title-section">
          <h1 className="project-header-title">
            {project.name}
            {project.is_archived && (
              <span className="project-header-badge project-header-badge--archived" aria-label="Archived">
                Archived
              </span>
            )}
          </h1>
          {project.description && (
            <p className="project-header-description">{project.description}</p>
          )}
        </div>
        <div className="project-header-actions">
          {onEdit && (
            <Button variant="secondary" size="sm" onClick={onEdit}>
              Edit
            </Button>
          )}
          {onArchive && (
            <Button
              variant="secondary"
              size="sm"
              onClick={onArchive}
              aria-label={project.is_archived ? 'Unarchive project' : 'Archive project'}
            >
              {project.is_archived ? 'Unarchive' : 'Archive'}
            </Button>
          )}
          {onDelete && (
            <Button variant="danger" size="sm" onClick={onDelete}>
              Delete
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProjectHeader;

