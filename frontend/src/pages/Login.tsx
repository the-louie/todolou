/**
 * Login Page
 *
 * User login page with email/password authentication.
 * Redirects to intended destination or dashboard after successful login.
 */

import React, { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuthContext } from '../contexts/AuthContext';
import AuthLayout from '../components/auth/AuthLayout';
import LoginForm from '../components/auth/LoginForm';

const Login: React.FC = () => {
  const { login, isLoading, error, clearError, isAuthenticated } = useAuthContext();
  const navigate = useNavigate();
  const location = useLocation();

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated && !isLoading) {
      const from = (location.state as any)?.from?.pathname || '/dashboard';
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, isLoading, navigate, location]);

  const handleLogin = async (credentials: { email: string; password: string }) => {
    const success = await login(credentials);
    if (success) {
      // Get redirect destination from location state or default to dashboard
      const from = (location.state as any)?.from?.pathname || '/dashboard';
      navigate(from, { replace: true });
    }
  };

  return (
    <AuthLayout title="Login" subtitle="Welcome back to ToDoLo">
      <LoginForm onSubmit={handleLogin} isLoading={isLoading} error={error} onClearError={clearError} />
    </AuthLayout>
  );
};

export default Login;

