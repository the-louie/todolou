/**
 * Login Page (Placeholder)
 *
 * Placeholder page for login functionality.
 * Will be fully implemented in TD-007.
 */

import React from 'react';
import { Link } from 'react-router-dom';
import Card from '../components/common/Card';

const Login: React.FC = () => {
  return (
    <div className="auth-page">
      <Card title="Login" className="auth-card">
        <p>Login functionality will be implemented in TD-007.</p>
        <p>
          <Link to="/dashboard">Go to Dashboard</Link>
        </p>
      </Card>
    </div>
  );
};

export default Login;

