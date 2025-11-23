/**
 * Projects Page (Placeholder)
 *
 * Placeholder page for project list view.
 * Will be fully implemented in TD-008.
 */

import React from 'react';
import { Link } from 'react-router-dom';
import Card from '../components/common/Card';
import MainContent from '../components/layout/MainContent';

const Projects: React.FC = () => {
  return (
    <MainContent>
      <div className="page-header">
        <h1>Projects</h1>
      </div>
      <Card title="Projects List">
        <p>Project management interface will be implemented in TD-008.</p>
        <p>
          <Link to="/dashboard">Back to Dashboard</Link>
        </p>
      </Card>
    </MainContent>
  );
};

export default Projects;

