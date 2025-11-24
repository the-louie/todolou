/**
 * Protected Route Component
 *
 * Wrapper component that checks authentication status and redirects unauthenticated users.
 * Shows loading state while checking authentication and preserves intended destination for post-login redirect.
 * Also checks token expiration and redirects if token is expired.
 */

import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuthContext } from '../../contexts/AuthContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
  redirectTo?: string;
}

/**
 * ProtectedRoute component that guards authenticated routes
 *
 * @param children - ReactNode to render when authenticated
 * @param redirectTo - Optional redirect path (defaults to '/login')
 *
 * @example
 * ```tsx
 * <ProtectedRoute>
 *   <Dashboard />
 * </ProtectedRoute>
 * ```
 */
const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  redirectTo = '/login',
}) => {
  const { isAuthenticated, isLoading, token } = useAuthContext();
  const location = useLocation();

  // Check token expiration
  const isTokenExpired = (): boolean => {
    if (!token) return true;
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const currentTime = Date.now() / 1000;
      return payload.exp <= currentTime;
    } catch (error) {
      return true; // Invalid token format is considered expired
    }
  };

  // Show loading state while checking authentication
  if (isLoading) {
    return (
      <div className="loading-container" role="status" aria-label="Loading">
        <div className="loading-spinner">Loading...</div>
      </div>
    );
  }

  // Check if token is expired
  if (token && isTokenExpired()) {
    // Token expired, redirect to login
    return <Navigate to={redirectTo} state={{ from: location, expired: true }} replace />;
  }

  // Redirect to login if not authenticated, preserving intended destination
  if (!isAuthenticated) {
    return <Navigate to={redirectTo} state={{ from: location }} replace />;
  }

  // Render children if authenticated
  return <>{children}</>;
};

export default ProtectedRoute;

