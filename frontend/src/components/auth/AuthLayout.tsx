/**
 * AuthLayout Component
 *
 * Consistent layout wrapper for authentication pages (login, register).
 * Provides centered layout, branding, and navigation between auth pages.
 */

import React from 'react';
import { Link } from 'react-router-dom';
import Card from '../common/Card';

export interface AuthLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
  footerLinks?: React.ReactNode;
}

/**
 * AuthLayout component for authentication pages
 *
 * @example
 * ```tsx
 * <AuthLayout title="Login" subtitle="Welcome back">
 *   <LoginForm />
 * </AuthLayout>
 * ```
 */
const AuthLayout: React.FC<AuthLayoutProps> = ({ children, title, subtitle, footerLinks }) => {
  const isLoginPage = title.toLowerCase() === 'login';
  const switchPagePath = isLoginPage ? '/register' : '/login';
  const switchPageText = isLoginPage ? "Don't have an account? Sign up" : 'Already have an account? Sign in';

  return (
    <div className="auth-page">
      <div className="auth-layout">
        <div className="auth-layout-header">
          <Link to="/dashboard" className="auth-logo">
            <h1>ToDoLo</h1>
          </Link>
          {subtitle && <p className="auth-subtitle">{subtitle}</p>}
        </div>

        <Card title={title} className="auth-card">
          {children}

          <div className="auth-form-links">
            <Link to={switchPagePath} className="auth-switch-link">
              {switchPageText}
            </Link>
          </div>

          {footerLinks && <div className="auth-footer-links">{footerLinks}</div>}
        </Card>
      </div>
    </div>
  );
};

export default AuthLayout;

