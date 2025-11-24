/**
 * ProjectList Component
 *
 * Grid/list view of user's projects with filtering and sorting.
 * Displays projects in a responsive grid or list layout with empty and loading states.
 */

import React, { useMemo } from 'react';
import type { ProjectResponse } from '../../services/project.service';
import ProjectCard from './ProjectCard';
import ProjectCardSkeleton from './ProjectCardSkeleton';
import ProjectEmptyState from './ProjectEmptyState';

export type ProjectFilter = 'active' | 'archived' | 'all';
export type ProjectSort = 'name-asc' | 'name-desc' | 'updated-desc' | 'created-desc';

export interface ProjectListProps {
  projects: ProjectResponse[];
  isLoading?: boolean;
  error?: string;
  onProjectClick?: (projectId: string) => void;
  onProjectEdit?: (projectId: string) => void;
  onProjectArchive?: (projectId: string) => void;
  onProjectDelete?: (projectId: string) => void;
  showArchived?: boolean;
  layout?: 'grid' | 'list';
  filter?: ProjectFilter;
  sort?: ProjectSort;
  onCreateProject?: () => void;
  className?: string;
}

/**
 * ProjectList component for displaying projects
 *
 * @example
 * ```tsx
 * <ProjectList
 *   projects={projects}
 *   isLoading={isLoading}
 *   onProjectClick={(id) => navigate(`/projects/${id}`)}
 *   layout="grid"
 *   filter="active"
 * />
 * ```
 */
const ProjectList: React.FC<ProjectListProps> = ({
  projects,
  isLoading = false,
  error,
  onProjectClick,
  onProjectEdit,
  onProjectArchive,
  onProjectDelete,
  layout = 'grid',
  filter = 'all',
  sort = 'updated-desc',
  onCreateProject,
  className = '',
}) => {
  // Filter and sort projects
  const filteredAndSortedProjects = useMemo(() => {
    let filtered = projects;

    // Apply filter
    if (filter === 'active') {
      filtered = filtered.filter((p) => !p.is_archived);
    } else if (filter === 'archived') {
      filtered = filtered.filter((p) => p.is_archived);
    }

    // Apply sort
    const sorted = [...filtered].sort((a, b) => {
      switch (sort) {
        case 'name-asc':
          return a.name.localeCompare(b.name);
        case 'name-desc':
          return b.name.localeCompare(a.name);
        case 'updated-desc':
          return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
        case 'created-desc':
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        default:
          return 0;
      }
    });

    return sorted;
  }, [projects, filter, sort]);

  if (isLoading) {
    return (
      <div className={`project-list project-list--${layout} ${className}`}>
        <ProjectCardSkeleton count={6} layout={layout} />
      </div>
    );
  }

  if (error) {
    return (
      <div className={`project-list project-list--error ${className}`}>
        <div className="project-list-error" role="alert">
          <p className="project-list-error-message">{error}</p>
        </div>
      </div>
    );
  }

  if (filteredAndSortedProjects.length === 0) {
    return (
      <div className={`project-list project-list--empty ${className}`}>
        <ProjectEmptyState onCreateProject={onCreateProject} />
      </div>
    );
  }

  return (
    <div className={`project-list project-list--${layout} ${className}`}>
      {filteredAndSortedProjects.map((project) => (
        <ProjectCard
          key={project.id}
          project={project}
          onClick={() => onProjectClick?.(project.id)}
          onEdit={() => onProjectEdit?.(project.id)}
          onArchive={() => onProjectArchive?.(project.id)}
          onDelete={() => onProjectDelete?.(project.id)}
          showStats={false}
        />
      ))}
    </div>
  );
};

export default ProjectList;

