/**
 * AppLayout Component
 *
 * Main application wrapper with Header, Sidebar, and MainContent components.
 * Provides responsive layout structure with mobile menu support and dark/light mode.
 */

import React, { useState, useEffect } from 'react';
import Header from './Header';
import Sidebar from './Sidebar';
import MainContent from './MainContent';
import { useThemeContext } from '../../contexts/ThemeContext';

interface AppLayoutProps {
  children: React.ReactNode;
}

/**
 * AppLayout component that wraps the application with consistent layout structure
 *
 * @example
 * ```tsx
 * <AppLayout>
 *   <Routes>
 *     <Route path="/dashboard" element={<Dashboard />} />
 *   </Routes>
 * </AppLayout>
 * ```
 */
const AppLayout: React.FC<AppLayoutProps> = ({ children }) => {
  const { theme } = useThemeContext();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Detect mobile screen size
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
      if (window.innerWidth >= 768) {
        setIsMobileMenuOpen(false);
      }
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const handleMenuToggle = () => {
    setIsMobileMenuOpen((prev) => !prev);
  };

  const handleMenuClose = () => {
    setIsMobileMenuOpen(false);
  };

  // Close mobile menu when clicking outside
  useEffect(() => {
    if (!isMobileMenuOpen || !isMobile) return;

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest('.sidebar') && !target.closest('.header-menu-toggle')) {
        setIsMobileMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isMobileMenuOpen, isMobile]);

  return (
    <div className={`app-layout app-layout--theme-${theme}`}>
      <Header onMenuToggle={handleMenuToggle} isMenuOpen={isMobileMenuOpen} />
      <div className="app-layout-body">
        <Sidebar isOpen={isMobile || isMobileMenuOpen} onClose={handleMenuClose} />
        {isMobile && isMobileMenuOpen && (
          <div className="sidebar-backdrop" onClick={handleMenuClose} aria-hidden="true" />
        )}
        <MainContent>{children}</MainContent>
      </div>
      <footer className="app-footer" role="contentinfo">
        <p>ToDoLo - A smarter TODO app</p>
      </footer>
    </div>
  );
};

export default AppLayout;
