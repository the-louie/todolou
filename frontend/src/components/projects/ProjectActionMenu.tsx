/**
 * ProjectActionMenu Component
 *
 * Dropdown menu for project actions (edit, archive/unarchive, delete).
 * Provides contextual actions based on project state.
 */

import React, { useEffect, useRef } from 'react';
import type { ProjectResponse } from '../../services/project.service';

export interface ProjectActionMenuProps {
  project: ProjectResponse;
  onEdit: () => void;
  onArchive: () => void;
  onUnarchive: () => void;
  onDelete: () => void;
  isOpen: boolean;
  onClose: () => void;
  triggerRef: React.RefObject<HTMLElement>;
}

/**
 * ProjectActionMenu component for project actions
 *
 * @example
 * ```tsx
 * <ProjectActionMenu
 *   project={project}
 *   onEdit={handleEdit}
 *   onArchive={handleArchive}
 *   onUnarchive={handleUnarchive}
 *   onDelete={handleDelete}
 *   isOpen={isMenuOpen}
 *   onClose={() => setIsMenuOpen(false)}
 *   triggerRef={menuTriggerRef}
 * />
 * ```
 */
const ProjectActionMenu: React.FC<ProjectActionMenuProps> = ({
  project,
  onEdit,
  onArchive,
  onUnarchive,
  onDelete,
  isOpen,
  onClose,
  triggerRef,
}) => {
  const menuRef = useRef<HTMLDivElement>(null);

  // Position menu relative to trigger
  useEffect(() => {
    if (isOpen && menuRef.current && triggerRef.current) {
      const triggerRect = triggerRef.current.getBoundingClientRect();
      const menuRect = menuRef.current.getBoundingClientRect();
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;

      // Position below trigger, aligned to right
      let top = triggerRect.bottom + 4;
      let left = triggerRect.right - menuRect.width;

      // Adjust if menu would go off screen
      if (left < 0) {
        left = triggerRect.left;
      }
      if (left + menuRect.width > viewportWidth) {
        left = viewportWidth - menuRect.width - 8;
      }
      if (top + menuRect.height > viewportHeight) {
        top = triggerRect.top - menuRect.height - 4;
      }

      menuRef.current.style.top = `${top}px`;
      menuRef.current.style.left = `${left}px`;
    }
  }, [isOpen, triggerRef]);

  // Handle click outside
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node) &&
        triggerRef.current &&
        !triggerRef.current.contains(event.target as Node)
      ) {
        onClose();
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, onClose, triggerRef]);

  if (!isOpen) return null;

  const handleAction = (action: () => void) => {
    action();
    onClose();
  };

  return (
    <div
      ref={menuRef}
      className="project-action-menu"
      role="menu"
      aria-label="Project actions"
      style={{ position: 'fixed', zIndex: 1000 }}
    >
      <button
        className="project-action-menu-item"
        onClick={() => handleAction(onEdit)}
        role="menuitem"
      >
        <span className="project-action-menu-icon">✏️</span>
        Edit Project
      </button>
      {project.is_archived ? (
        <button
          className="project-action-menu-item"
          onClick={() => handleAction(onUnarchive)}
          role="menuitem"
        >
          <span className="project-action-menu-icon">📂</span>
          Unarchive Project
        </button>
      ) : (
        <button
          className="project-action-menu-item"
          onClick={() => handleAction(onArchive)}
          role="menuitem"
        >
          <span className="project-action-menu-icon">📦</span>
          Archive Project
        </button>
      )}
      <div className="project-action-menu-divider" />
      <button
        className="project-action-menu-item project-action-menu-item--danger"
        onClick={() => handleAction(onDelete)}
        role="menuitem"
      >
        <span className="project-action-menu-icon">🗑️</span>
        Delete Project
      </button>
    </div>
  );
};

export default ProjectActionMenu;

