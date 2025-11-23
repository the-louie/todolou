/**
 * Header Component
 *
 * Top navigation bar with logo, user menu, theme toggle, and mobile hamburger menu.
 * Displays user information when authenticated and navigation links.
 */

import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthContext } from '../../contexts/AuthContext';
import { useThemeContext } from '../../contexts/ThemeContext';
import Button from '../common/Button';

export interface HeaderProps {
  onMenuToggle?: () => void;
  isMenuOpen?: boolean;
}

/**
 * Header component with navigation and user menu
 *
 * @example
 * ```tsx
 * <Header onMenuToggle={handleMenuToggle} isMenuOpen={isMenuOpen} />
 * ```
 */
const Header: React.FC<HeaderProps> = ({ onMenuToggle, isMenuOpen }) => {
  const { user, isAuthenticated, logout } = useAuthContext();
  const { theme, toggleTheme } = useThemeContext();
  const navigate = useNavigate();
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  // Close user menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
    };

    if (userMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [userMenuOpen]);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
    setUserMenuOpen(false);
  };

  const getUserInitials = () => {
    if (!user) return 'U';
    const firstName = user.first_name || '';
    const lastName = user.last_name || '';
    if (firstName && lastName) {
      return `${firstName[0]}${lastName[0]}`.toUpperCase();
    }
    if (user.email) {
      return user.email[0].toUpperCase();
    }
    return 'U';
  };

  const getUserDisplayName = () => {
    if (!user) return 'User';
    if (user.first_name && user.last_name) {
      return `${user.first_name} ${user.last_name}`;
    }
    if (user.first_name) {
      return user.first_name;
    }
    return user.email.split('@')[0];
  };

  return (
    <header className="header" role="banner">
      <div className="header-container">
        <div className="header-left">
          <button
            className="header-menu-toggle"
            onClick={onMenuToggle}
            aria-label="Toggle menu"
            aria-expanded={isMenuOpen}
            aria-controls="sidebar"
          >
            <span className="hamburger-icon">☰</span>
          </button>
          <Link to="/dashboard" className="header-logo">
            <h1>ToDoLo</h1>
          </Link>
        </div>

        {isAuthenticated && (
          <nav className="header-nav" aria-label="Main navigation">
            <Link to="/dashboard" className="header-nav-link">
              Dashboard
            </Link>
            <Link to="/projects" className="header-nav-link">
              Projects
            </Link>
            <Link to="/profile" className="header-nav-link">
              Profile
            </Link>
          </nav>
        )}

        <div className="header-right">
          <button
            className="header-theme-toggle"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          >
            {theme === 'light' ? '🌙' : '☀️'}
          </button>

          {isAuthenticated ? (
            <div className="header-user-menu" ref={userMenuRef}>
              <button
                className="header-user-button"
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                aria-label="User menu"
                aria-expanded={userMenuOpen}
              >
                <div className="header-user-avatar" aria-hidden="true">
                  {getUserInitials()}
                </div>
                <span className="header-user-name">{getUserDisplayName()}</span>
              </button>
              {userMenuOpen && (
                <div className="header-user-dropdown" role="menu">
                  <div className="header-user-info">
                    <div className="header-user-avatar-large">{getUserInitials()}</div>
                    <div>
                      <div className="header-user-name-large">{getUserDisplayName()}</div>
                      <div className="header-user-email">{user?.email}</div>
                    </div>
                  </div>
                  <div className="header-user-divider" />
                  <Link
                    to="/profile"
                    className="header-user-menu-item"
                    onClick={() => setUserMenuOpen(false)}
                    role="menuitem"
                  >
                    Profile Settings
                  </Link>
                  <button
                    className="header-user-menu-item"
                    onClick={handleLogout}
                    role="menuitem"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="header-auth-links">
              <Link to="/login">
                <Button variant="secondary" size="sm">
                  Login
                </Button>
              </Link>
              <Link to="/register">
                <Button variant="primary" size="sm">
                  Register
                </Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
