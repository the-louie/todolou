/**
 * Register Page (Placeholder)
 *
 * Placeholder page for registration functionality.
 * Will be fully implemented in TD-007.
 */

import React from 'react';
import { Link } from 'react-router-dom';
import Card from '../components/common/Card';

const Register: React.FC = () => {
  return (
    <div className="auth-page">
      <Card title="Register" className="auth-card">
        <p>Registration functionality will be implemented in TD-007.</p>
        <p>
          <Link to="/dashboard">Go to Dashboard</Link>
        </p>
      </Card>
    </div>
  );
};

export default Register;

