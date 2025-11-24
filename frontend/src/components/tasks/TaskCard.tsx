/**
 * TaskCard Component
 *
 * Individual task display card with priority, status, deadline indicators, and quick actions.
 * Supports click navigation, hover effects, and responsive design.
 */

import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { TaskResponse } from '../../services/task.service';
import {
  getPriorityLabel,
  getPriorityColor,
  getStatusLabel,
  getStatusColor,
  calculateDeadlineUrgency,
  formatDeadline,
  TaskStatus,
} from '../../utils/taskConstants';
import { useAuthContext } from '../../contexts/AuthContext';
import Card from '../common/Card';
import TaskActionMenu from './TaskActionMenu';

export interface TaskCardProps {
  task: TaskResponse;
  onClick?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  onStatusChange?: (status: string) => void;
  showAssignee?: boolean;
  className?: string;
}

/**
 * TaskCard component for displaying individual tasks
 *
 * @example
 * ```tsx
 * <TaskCard
 *   task={task}
 *   onClick={handleClick}
 *   onEdit={handleEdit}
 *   onDelete={handleDelete}
 *   onStatusChange={handleStatusChange}
 * />
 * ```
 */
const TaskCard: React.FC<TaskCardProps> = ({
  task,
  onClick,
  onEdit,
  onDelete,
  onStatusChange,
  showAssignee = false,
  className = '',
}) => {
  const navigate = useNavigate();
  const { user } = useAuthContext();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuTriggerRef = useRef<HTMLButtonElement>(null);

  const priorityColor = getPriorityColor(task.priority);
  const statusColor = getStatusColor(task.status);
  const deadlineUrgency = calculateDeadlineUrgency(task.deadline);
  const isCompleted = task.status === TaskStatus.Done;

  const handleCardClick = (e: React.MouseEvent) => {
    // Don't navigate if clicking on action buttons
    if ((e.target as HTMLElement).closest('.task-card-actions')) {
      return;
    }
    if (onClick) {
      onClick();
    } else {
      navigate(`/tasks/${task.id}`);
    }
  };

  const handleMenuToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsMenuOpen(!isMenuOpen);
  };

  const cardClasses = [
    'task-card',
    isCompleted ? 'task-card--completed' : '',
    deadlineUrgency === 'overdue' ? 'task-card--overdue' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <>
      <Card
        className={cardClasses}
        hoverable={!isCompleted}
        onClick={handleCardClick}
        variant="elevated"
      >
        <div className="task-card-header">
          <div className="task-card-title-section">
            <h3 className="task-card-title" title={task.title}>
              {task.title}
            </h3>
            <div className="task-card-badges">
              <span
                className="task-priority"
                style={{ '--priority-color': priorityColor } as React.CSSProperties}
                title={`Priority: ${getPriorityLabel(task.priority)}`}
                aria-label={`Priority: ${getPriorityLabel(task.priority)}`}
              >
                <span className="task-priority-indicator" />
                <span className="task-priority-label">{getPriorityLabel(task.priority)}</span>
              </span>
              <span
                className="task-status"
                style={{ '--status-color': statusColor } as React.CSSProperties}
                title={`Status: ${getStatusLabel(task.status)}`}
                aria-label={`Status: ${getStatusLabel(task.status)}`}
              >
                {getStatusLabel(task.status)}
              </span>
            </div>
          </div>
          <div className="task-card-actions">
            <button
              ref={menuTriggerRef}
              className="task-card-menu-button"
              onClick={handleMenuToggle}
              aria-label="Task actions"
              aria-expanded={isMenuOpen}
              aria-haspopup="true"
            >
              ⋮
            </button>
          </div>
        </div>

        {task.description && (
          <p className="task-card-description" title={task.description}>
            {task.description.length > 150
              ? `${task.description.substring(0, 150)}...`
              : task.description}
          </p>
        )}

        <div className="task-card-meta">
          {task.deadline && (
            <div
              className={`task-deadline task-deadline--${deadlineUrgency || 'on-time'}`}
              title={formatDeadline(task.deadline)}
            >
              <span className="task-deadline-icon" aria-hidden="true">
                📅
              </span>
              <span className="task-deadline-text">{formatDeadline(task.deadline)}</span>
            </div>
          )}
          {showAssignee && (
            <div className="task-assignee">
              <span className="task-assignee-label">Assigned to:</span>
              <span className="task-assignee-name">
                {task.assignee_id === user?.id ? 'Me' : task.assignee_id ? 'User' : 'Unassigned'}
              </span>
            </div>
          )}
        </div>
      </Card>

      {menuTriggerRef.current && (
        <TaskActionMenu
          task={task}
          onEdit={() => {
            setIsMenuOpen(false);
            if (onEdit) onEdit();
          }}
          onDelete={() => {
            setIsMenuOpen(false);
            if (onDelete) onDelete();
          }}
          onStatusChange={(status) => {
            setIsMenuOpen(false);
            if (onStatusChange) onStatusChange(status);
          }}
          isOpen={isMenuOpen}
          onClose={() => setIsMenuOpen(false)}
          triggerRef={menuTriggerRef}
        />
      )}
    </>
  );
};

export default TaskCard;

