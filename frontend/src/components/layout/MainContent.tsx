/**
 * MainContent Component
 *
 * Wrapper component for main content area with consistent styling, spacing, and responsive behavior.
 * Provides semantic HTML structure and supports full-width mode for dashboard views.
 */

import React from 'react';

interface MainContentProps {
  children: React.ReactNode;
  className?: string;
  fullWidth?: boolean;
}

/**
 * MainContent component that wraps page content with consistent styling
 *
 * @param children - ReactNode content to display
 * @param className - Additional CSS classes
 * @param fullWidth - Boolean to remove max-width constraint for dashboard views
 *
 * @example
 * ```tsx
 * <MainContent>
 *   <DashboardContent />
 * </MainContent>
 * ```
 *
 * @example
 * ```tsx
 * <MainContent fullWidth>
 *   <FullWidthDashboard />
 * </MainContent>
 * ```
 */
const MainContent: React.FC<MainContentProps> = ({
  children,
  className = '',
  fullWidth = false,
}) => {
  const contentClasses = `main-content ${fullWidth ? 'main-content--full-width' : ''} ${className}`.trim();

  return (
    <main className={contentClasses} role="main">
      {children}
    </main>
  );
};

export default MainContent;

