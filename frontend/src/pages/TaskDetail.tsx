/**
 * Task Detail Page (Placeholder)
 *
 * Placeholder page for task detail view.
 * Will be fully implemented in TD-009.
 */

import React from 'react';
import { useParams, Link } from 'react-router-dom';
import Card from '../components/common/Card';
import MainContent from '../components/layout/MainContent';

const TaskDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();

  return (
    <MainContent>
      <div className="page-header">
        <h1>Task Details</h1>
      </div>
      <Card title={`Task ${id}`}>
        <p>Task detail view will be implemented in TD-009.</p>
        <p>
          <Link to="/dashboard">Back to Dashboard</Link>
        </p>
      </Card>
    </MainContent>
  );
};

export default TaskDetail;

