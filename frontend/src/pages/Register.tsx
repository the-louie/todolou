/**
 * Register Page
 *
 * User registration page with email, password, and optional name fields.
 * Redirects to dashboard after successful registration.
 */

import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthContext } from '../contexts/AuthContext';
import AuthLayout from '../components/auth/AuthLayout';
import RegisterForm from '../components/auth/RegisterForm';

const Register: React.FC = () => {
  const { register, isLoading, error, fieldErrors, clearError, isAuthenticated } = useAuthContext();
  const navigate = useNavigate();

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated && !isLoading) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, isLoading, navigate]);

  const handleRegister = async (userData: {
    email: string;
    password: string;
    first_name?: string;
    last_name?: string;
  }) => {
    const success = await register(userData);
    if (success) {
      // Redirect to dashboard after successful registration
      navigate('/dashboard', { replace: true });
    }
  };

  return (
    <AuthLayout title="Create Account" subtitle="Join ToDoLo and start managing your tasks">
      <RegisterForm
        onSubmit={handleRegister}
        isLoading={isLoading}
        error={error || undefined}
        fieldErrors={fieldErrors}
        onClearError={clearError}
      />
    </AuthLayout>
  );
};

export default Register;

