/**
 * ProjectStats Component
 *
 * Display project statistics in a visual format with progress indicators.
 * Shows task counts, completion status, and progress bars.
 */

import React from 'react';
import type { ProjectStatsResponse } from '../../services/project.service';

export interface ProjectStatsProps {
  stats: ProjectStatsResponse | null;
  projectId?: string;
  compact?: boolean;
  className?: string;
}

/**
 * ProjectStats component for displaying project statistics
 *
 * @example
 * ```tsx
 * <ProjectStats stats={projectStats} compact={false} />
 * ```
 */
const ProjectStats: React.FC<ProjectStatsProps> = ({ stats, compact = false, className = '' }) => {
  if (!stats) {
    return (
      <div className={`project-stats ${compact ? 'project-stats--compact' : ''} ${className}`}>
        <p className="project-stats-empty">No statistics available</p>
      </div>
    );
  }

  const completionPercentage =
    stats.total_tasks > 0 ? Math.round((stats.completed_tasks / stats.total_tasks) * 100) : 0;
  const pendingTasks = stats.total_tasks - stats.completed_tasks;

  if (compact) {
    return (
      <div className={`project-stats project-stats--compact ${className}`}>
        <div className="project-stats-item">
          <span className="project-stats-label">Tasks</span>
          <span className="project-stats-value">{stats.total_tasks}</span>
        </div>
        <div className="project-stats-item">
          <span className="project-stats-label">Completed</span>
          <span className="project-stats-value project-stats-value--success">
            {stats.completed_tasks}
          </span>
        </div>
        {pendingTasks > 0 && (
          <div className="project-stats-item">
            <span className="project-stats-label">Pending</span>
            <span className="project-stats-value">{pendingTasks}</span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={`project-stats ${className}`}>
      <div className="project-stats-grid">
        <div className="project-stats-card">
          <div className="project-stats-label">Total Tasks</div>
          <div className="project-stats-value project-stats-value--large">{stats.total_tasks}</div>
        </div>
        <div className="project-stats-card">
          <div className="project-stats-label">Completed</div>
          <div className="project-stats-value project-stats-value--large project-stats-value--success">
            {stats.completed_tasks}
          </div>
        </div>
        <div className="project-stats-card">
          <div className="project-stats-label">Pending</div>
          <div className="project-stats-value project-stats-value--large">{pendingTasks}</div>
        </div>
        <div className="project-stats-card project-stats-card--full">
          <div className="project-stats-label">Completion</div>
          <div className="project-stats-progress">
            <div className="project-stats-progress-bar">
              <div
                className="project-stats-progress-fill"
                style={{ width: `${completionPercentage}%` }}
                role="progressbar"
                aria-valuenow={completionPercentage}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`${completionPercentage}% complete`}
              />
            </div>
            <span className="project-stats-percentage">{completionPercentage}%</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectStats;

