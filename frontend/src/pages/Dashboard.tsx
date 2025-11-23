/**
 * Dashboard Page
 *
 * Main project/task overview page with welcome message and project statistics.
 * Displays user information and provides navigation to projects.
 */

import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuthContext } from '../contexts/AuthContext';
import { useProjectContext } from '../contexts/ProjectContext';
import MainContent from '../components/layout/MainContent';
import Card from '../components/common/Card';
import Button from '../components/common/Button';

const Dashboard: React.FC = () => {
  const { user, isAuthenticated } = useAuthContext();
  const { projects, stats, fetchProjects, fetchStats } = useProjectContext();

  useEffect(() => {
    if (isAuthenticated) {
      fetchProjects(false, 1, 10);
      fetchStats();
    }
  }, [isAuthenticated, fetchProjects, fetchStats]);

  const getUserDisplayName = () => {
    if (!user) return 'User';
    if (user.first_name && user.last_name) {
      return `${user.first_name} ${user.last_name}`;
    }
    if (user.first_name) {
      return user.first_name;
    }
    return user.email.split('@')[0];
  };

  const activeProjects = projects.filter((p) => !p.is_archived);

  return (
    <MainContent>
      <div className="dashboard">
        <div className="page-header">
          <h1>Dashboard</h1>
          {isAuthenticated && user && (
            <p className="dashboard-welcome">Welcome back, {getUserDisplayName()}!</p>
          )}
        </div>

        <div className="dashboard-grid">
          <Card title="Quick Actions" className="dashboard-card">
            <div className="dashboard-actions">
              <Link to="/projects">
                <Button variant="primary" fullWidth>
                  View All Projects
                </Button>
              </Link>
              <Link to="/projects/new">
                <Button variant="secondary" fullWidth>
                  Create New Project
                </Button>
              </Link>
            </div>
          </Card>

          {stats && (
            <Card title="Statistics" className="dashboard-card">
              <div className="dashboard-stats">
                <div className="dashboard-stat">
                  <span className="dashboard-stat-label">Active Projects</span>
                  <span className="dashboard-stat-value">{stats.active_projects || 0}</span>
                </div>
                <div className="dashboard-stat">
                  <span className="dashboard-stat-label">Total Tasks</span>
                  <span className="dashboard-stat-value">{stats.total_tasks || 0}</span>
                </div>
                <div className="dashboard-stat">
                  <span className="dashboard-stat-label">Completed Tasks</span>
                  <span className="dashboard-stat-value">{stats.completed_tasks || 0}</span>
                </div>
              </div>
            </Card>
          )}

          <Card title="Recent Projects" className="dashboard-card dashboard-card--full-width">
            {activeProjects.length === 0 ? (
              <div className="dashboard-empty">
                <p>No projects yet. Create your first project to get started!</p>
                <Link to="/projects/new">
                  <Button variant="primary">Create Project</Button>
                </Link>
              </div>
            ) : (
              <div className="dashboard-projects">
                {activeProjects.slice(0, 5).map((project) => (
                  <Link
                    key={project.id}
                    to={`/projects/${project.id}`}
                    className="dashboard-project-link"
                  >
                    <Card hoverable className="dashboard-project-card">
                      <h3>{project.name}</h3>
                      {project.description && <p>{project.description}</p>}
                    </Card>
                  </Link>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </MainContent>
  );
};

export default Dashboard;

