/**
 * Project Detail Page (Placeholder)
 *
 * Placeholder page for project details and task list.
 * Will be fully implemented in TD-008.
 */

import React from 'react';
import { useParams, Link } from 'react-router-dom';
import Card from '../components/common/Card';
import MainContent from '../components/layout/MainContent';

const ProjectDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();

  return (
    <MainContent>
      <div className="page-header">
        <h1>Project Details</h1>
      </div>
      <Card title={`Project ${id}`}>
        <p>Project detail view will be implemented in TD-008.</p>
        <p>
          <Link to="/projects">Back to Projects</Link>
        </p>
      </Card>
    </MainContent>
  );
};

export default ProjectDetail;

