/**
 * TaskActionMenu Component
 *
 * Dropdown menu for task actions (edit, delete, quick status change).
 * Provides contextual actions based on task state.
 */

import React, { useEffect, useRef } from 'react';
import type { TaskResponse } from '../../services/task.service';
import { TaskStatus, getStatusLabel } from '../../utils/taskConstants';

export interface TaskActionMenuProps {
  task: TaskResponse;
  onEdit: () => void;
  onDelete: () => void;
  onStatusChange: (status: string) => void;
  isOpen: boolean;
  onClose: () => void;
  triggerRef: React.RefObject<HTMLElement>;
}

/**
 * TaskActionMenu component for task actions
 *
 * @example
 * ```tsx
 * <TaskActionMenu
 *   task={task}
 *   onEdit={handleEdit}
 *   onDelete={handleDelete}
 *   onStatusChange={handleStatusChange}
 *   isOpen={isMenuOpen}
 *   onClose={() => setIsMenuOpen(false)}
 *   triggerRef={menuTriggerRef}
 * />
 * ```
 */
const TaskActionMenu: React.FC<TaskActionMenuProps> = ({
  task,
  onEdit,
  onDelete,
  onStatusChange,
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

  const statusOptions = [
    { value: TaskStatus.Todo, label: getStatusLabel(TaskStatus.Todo) },
    { value: TaskStatus.InProgress, label: getStatusLabel(TaskStatus.InProgress) },
    { value: TaskStatus.Done, label: getStatusLabel(TaskStatus.Done) },
    { value: TaskStatus.Cancelled, label: getStatusLabel(TaskStatus.Cancelled) },
  ].filter((option) => option.value !== task.status);

  return (
    <div
      ref={menuRef}
      className="task-action-menu"
      role="menu"
      aria-label="Task actions"
      style={{ position: 'fixed', zIndex: 1000 }}
    >
      <button
        className="task-action-menu-item"
        onClick={() => handleAction(onEdit)}
        role="menuitem"
      >
        <span className="task-action-menu-icon">✏️</span>
        Edit Task
      </button>
      {statusOptions.length > 0 && (
        <>
          <div className="task-action-menu-divider" />
          <div className="task-action-menu-section">
            <div className="task-action-menu-section-label">Change Status</div>
            {statusOptions.map((option) => (
              <button
                key={option.value}
                className="task-action-menu-item"
                onClick={() => handleAction(() => onStatusChange(option.value))}
                role="menuitem"
              >
                <span className="task-action-menu-icon">✓</span>
                Mark as {option.label}
              </button>
            ))}
          </div>
        </>
      )}
      <div className="task-action-menu-divider" />
      <button
        className="task-action-menu-item task-action-menu-item--danger"
        onClick={() => handleAction(onDelete)}
        role="menuitem"
      >
        <span className="task-action-menu-icon">🗑️</span>
        Delete Task
      </button>
    </div>
  );
};

export default TaskActionMenu;

