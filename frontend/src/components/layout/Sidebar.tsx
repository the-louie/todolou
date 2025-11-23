/**
 * Sidebar Component
 *
 * Project navigation sidebar with project list, quick switching, and create project button.
 * Displays project statistics and supports mobile-responsive behavior.
 */

import React, { useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useProjectContext } from '../../contexts/ProjectContext';
import Button from '../common/Button';

export interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

/**
 * Sidebar component with project navigation
 *
 * @example
 * ```tsx
 * <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
 * ```
 */
const Sidebar: React.FC<SidebarProps> = ({ isOpen = true, onClose }) => {
  const {
    projects,
    currentProject,
    setCurrentProject,
    isLoading,
    fetchProjects,
  } = useProjectContext();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    // Fetch projects when sidebar mounts
    fetchProjects(false, 1, 50);
  }, [fetchProjects]);

  const handleProjectClick = (projectId: string) => {
    const project = projects.find((p) => p.id === projectId);
    if (project) {
      setCurrentProject(project);
      navigate(`/projects/${projectId}`);
      // Close mobile sidebar after selection
      if (onClose) {
        onClose();
      }
    }
  };

  const handleCreateProject = () => {
    navigate('/projects/new');
    if (onClose) {
      onClose();
    }
  };

  const isActiveRoute = (path: string) => {
    return location.pathname === path || location.pathname.startsWith(`${path}/`);
  };

  return (
    <aside
      id="sidebar"
      className={`sidebar ${isOpen ? 'sidebar--open' : 'sidebar--closed'}`}
      role="complementary"
      aria-label="Project navigation"
    >
      <div className="sidebar-content">
        <nav className="sidebar-nav" aria-label="Main navigation">
          <Link
            to="/dashboard"
            className={`sidebar-nav-item ${isActiveRoute('/dashboard') ? 'sidebar-nav-item--active' : ''}`}
            onClick={onClose}
          >
            Dashboard
          </Link>
          <Link
            to="/projects"
            className={`sidebar-nav-item ${isActiveRoute('/projects') && !currentProject ? 'sidebar-nav-item--active' : ''}`}
            onClick={onClose}
          >
            All Projects
          </Link>
        </nav>

        <div className="sidebar-section">
          <div className="sidebar-section-header">
            <h2 className="sidebar-section-title">Projects</h2>
            <Button
              variant="primary"
              size="sm"
              onClick={handleCreateProject}
              aria-label="Create new project"
            >
              + New
            </Button>
          </div>

          {isLoading ? (
            <div className="sidebar-loading" aria-label="Loading projects">
              Loading projects...
            </div>
          ) : projects.length === 0 ? (
            <div className="sidebar-empty">
              <p>No projects yet</p>
              <Button variant="secondary" size="sm" onClick={handleCreateProject}>
                Create your first project
              </Button>
            </div>
          ) : (
            <ul className="sidebar-project-list" role="list">
              {projects
                .filter((p) => !p.is_archived)
                .map((project) => (
                  <li key={project.id} role="listitem">
                    <button
                      className={`sidebar-project-item ${
                        currentProject?.id === project.id ? 'sidebar-project-item--active' : ''
                      }`}
                      onClick={() => handleProjectClick(project.id)}
                      aria-label={`Open project ${project.name}`}
                      aria-current={currentProject?.id === project.id ? 'page' : undefined}
                    >
                      <span className="sidebar-project-name">{project.name}</span>
                      {project.description && (
                        <span className="sidebar-project-description">{project.description}</span>
                      )}
                    </button>
                  </li>
                ))}
            </ul>
          )}

          {projects.filter((p) => p.is_archived).length > 0 && (
            <details className="sidebar-archived">
              <summary className="sidebar-archived-summary">
                Archived ({projects.filter((p) => p.is_archived).length})
              </summary>
              <ul className="sidebar-project-list" role="list">
                {projects
                  .filter((p) => p.is_archived)
                  .map((project) => (
                    <li key={project.id} role="listitem">
                      <button
                        className="sidebar-project-item sidebar-project-item--archived"
                        onClick={() => handleProjectClick(project.id)}
                        aria-label={`Open archived project ${project.name}`}
                      >
                        <span className="sidebar-project-name">{project.name}</span>
                      </button>
                    </li>
                  ))}
              </ul>
            </details>
          )}
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
