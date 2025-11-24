/**
 * ProjectCardSkeleton Component
 *
 * Loading skeleton for project cards during data fetch.
 * Provides visual feedback while projects are loading.
 */

import React from 'react';

export interface ProjectCardSkeletonProps {
  count?: number;
  layout?: 'grid' | 'list';
}

/**
 * ProjectCardSkeleton component for loading states
 *
 * @example
 * ```tsx
 * <ProjectCardSkeleton count={6} layout="grid" />
 * ```
 */
const ProjectCardSkeleton: React.FC<ProjectCardSkeletonProps> = ({ count = 1, layout = 'grid' }) => {
  return (
    <>
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={`skeleton-${index}`}
          className={`project-card-skeleton project-card-skeleton--${layout}`}
          aria-label="Loading project"
        >
          <div className="project-card-skeleton-header">
            <div className="project-card-skeleton-title" />
            <div className="project-card-skeleton-badge" />
          </div>
          <div className="project-card-skeleton-description" />
          <div className="project-card-skeleton-stats">
            <div className="project-card-skeleton-stat" />
            <div className="project-card-skeleton-stat" />
          </div>
          <div className="project-card-skeleton-actions" />
        </div>
      ))}
    </>
  );
};

export default ProjectCardSkeleton;

