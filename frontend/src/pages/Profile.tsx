/**
 * Profile Page (Placeholder)
 *
 * Placeholder page for user profile and settings.
 * Will be fully implemented in a future ticket.
 */

import React from 'react';
import { Link } from 'react-router-dom';
import Card from '../components/common/Card';
import MainContent from '../components/layout/MainContent';

const Profile: React.FC = () => {
  return (
    <MainContent>
      <div className="page-header">
        <h1>Profile</h1>
      </div>
      <Card title="User Profile">
        <p>Profile and settings page will be implemented in a future ticket.</p>
        <p>
          <Link to="/dashboard">Back to Dashboard</Link>
        </p>
      </Card>
    </MainContent>
  );
};

export default Profile;

