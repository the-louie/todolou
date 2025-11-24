/**
 * ProjectCard Component
 *
 * Individual project display card with stats, actions, and visual indicators.
 * Supports both grid and list layouts with hover effects and quick actions.
 */

import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { ProjectResponse } from '../../services/project.service';
import Card from '../common/Card';
import Button from '../common/Button';
import ProjectActionMenu from './ProjectActionMenu';

export interface ProjectCardProps {
  project: ProjectResponse;
  onClick?: () => void;
  onEdit?: () => void;
  onArchive?: () => void;
  onDelete?: () => void;
  showStats?: boolean;
  className?: string;
}

/**
 * ProjectCard component for displaying individual projects
 *
 * @example
 * ```tsx
 * <ProjectCard
 *   project={project}
 *   onEdit={handleEdit}
 *   onArchive={handleArchive}
 *   onDelete={handleDelete}
 *   showStats={true}
 * />
 * ```
 */
const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  onClick,
  onEdit,
  onArchive,
  onDelete,
  showStats = false,
  className = '',
}) => {
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuTriggerRef = useRef<HTMLButtonElement>(null);

  const handleCardClick = (e: React.MouseEvent) => {
    // Don't navigate if clicking on action buttons
    if ((e.target as HTMLElement).closest('.project-card-actions')) {
      return;
    }
    if (onClick) {
      onClick();
    } else {
      navigate(`/projects/${project.id}`);
    }
  };

  const handleMenuToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsMenuOpen(!isMenuOpen);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const cardClasses = `project-card ${project.is_archived ? 'project-card--archived' : ''} ${className}`.trim();

  return (
    <>
      <Card
        className={cardClasses}
        hoverable={!project.is_archived}
        onClick={handleCardClick}
        variant="elevated"
      >
        <div className="project-card-header">
          <div className="project-card-title-section">
            <h3 className="project-card-title">{project.name}</h3>
            {project.is_archived && (
              <span className="project-card-badge project-card-badge--archived" aria-label="Archived">
                Archived
              </span>
            )}
          </div>
          <div className="project-card-actions">
            <button
              ref={menuTriggerRef}
              className="project-card-menu-button"
              onClick={handleMenuToggle}
              aria-label="Project actions"
              aria-expanded={isMenuOpen}
              aria-haspopup="true"
            >
              ⋮
            </button>
          </div>
        </div>

        {project.description && (
          <p className="project-card-description" title={project.description}>
            {project.description.length > 100
              ? `${project.description.substring(0, 100)}...`
              : project.description}
          </p>
        )}

        {showStats && (
          <div className="project-card-stats">
            <div className="project-card-stat">
              <span className="project-card-stat-label">Created</span>
              <span className="project-card-stat-value">{formatDate(project.created_at)}</span>
            </div>
            {project.updated_at !== project.created_at && (
              <div className="project-card-stat">
                <span className="project-card-stat-label">Updated</span>
                <span className="project-card-stat-value">{formatDate(project.updated_at)}</span>
              </div>
            )}
          </div>
        )}

        <div className="project-card-footer">
          <Button
            variant="secondary"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              if (onClick) {
                onClick();
              } else {
                navigate(`/projects/${project.id}`);
              }
            }}
          >
            View Project
          </Button>
        </div>
      </Card>

      {menuTriggerRef.current && (
        <ProjectActionMenu
          project={project}
          onEdit={() => {
            setIsMenuOpen(false);
            if (onEdit) onEdit();
          }}
          onArchive={() => {
            setIsMenuOpen(false);
            if (onArchive) onArchive();
          }}
          onUnarchive={() => {
            setIsMenuOpen(false);
            if (onArchive) onArchive();
          }}
          onDelete={() => {
            setIsMenuOpen(false);
            if (onDelete) onDelete();
          }}
          isOpen={isMenuOpen}
          onClose={() => setIsMenuOpen(false)}
          triggerRef={menuTriggerRef}
        />
      )}
    </>
  );
};

export default ProjectCard;

