/**
 * TaskFilterControls Component
 *
 * Filter and sort controls for task list.
 * Provides status, priority, assignee filters and sorting options.
 */

import React from 'react';
import Select from '../common/Select';
import Button from '../common/Button';
import { getPriorityOptions, getStatusOptions, Priority } from '../../utils/taskConstants';

export type TaskFilter = {
  status?: string;
  priority?: number;
  assignee_id?: string;
};

export type TaskSort =
  | 'deadline-asc'
  | 'deadline-desc'
  | 'priority-desc'
  | 'priority-asc'
  | 'created-desc'
  | 'updated-desc'
  | 'title-asc'
  | 'title-desc';

export interface TaskFilterControlsProps {
  filter: TaskFilter;
  sort: TaskSort;
  onFilterChange: (filter: TaskFilter) => void;
  onSortChange: (sort: TaskSort) => void;
  onClearFilters: () => void;
  className?: string;
}

/**
 * TaskFilterControls component for filtering and sorting tasks
 *
 * @example
 * ```tsx
 * <TaskFilterControls
 *   filter={filter}
 *   sort={sort}
 *   onFilterChange={setFilter}
 *   onSortChange={setSort}
 *   onClearFilters={clearFilters}
 * />
 * ```
 */
const TaskFilterControls: React.FC<TaskFilterControlsProps> = ({
  filter,
  sort,
  onFilterChange,
  onSortChange,
  onClearFilters,
  className = '',
}) => {
  const statusOptions = [
    { value: '', label: 'All Statuses' },
    ...getStatusOptions().map((opt) => ({ value: opt.value, label: opt.label })),
  ];

  const priorityOptions = [
    { value: '', label: 'All Priorities' },
    ...getPriorityOptions().map((opt) => ({ value: opt.value, label: opt.label })),
  ];

  const assigneeOptions = [
    { value: '', label: 'All Assignees' },
    { value: 'unassigned', label: 'Unassigned' },
    { value: 'me', label: 'Me' },
  ];

  const sortOptions = [
    { value: 'deadline-asc', label: 'Deadline (Earliest)' },
    { value: 'deadline-desc', label: 'Deadline (Latest)' },
    { value: 'priority-desc', label: 'Priority (High to Low)' },
    { value: 'priority-asc', label: 'Priority (Low to High)' },
    { value: 'created-desc', label: 'Created (Recent)' },
    { value: 'updated-desc', label: 'Updated (Recent)' },
    { value: 'title-asc', label: 'Title (A-Z)' },
    { value: 'title-desc', label: 'Title (Z-A)' },
  ];

  const handleStatusChange = (value: string | number) => {
    onFilterChange({ ...filter, status: value ? String(value) : undefined });
  };

  const handlePriorityChange = (value: string | number) => {
    onFilterChange({
      ...filter,
      priority: value !== '' ? (value as number) : undefined,
    });
  };

  const handleAssigneeChange = (value: string | number) => {
    onFilterChange({ ...filter, assignee_id: value ? String(value) : undefined });
  };

  const hasActiveFilters =
    filter.status || filter.priority !== undefined || filter.assignee_id;

  return (
    <div className={`task-filter-controls ${className}`}>
      <div className="task-filter-controls-row">
        <Select
          label="Status"
          value={filter.status || ''}
          onChange={handleStatusChange}
          options={statusOptions}
          placeholder="All Statuses"
          fullWidth
        />

        <Select
          label="Priority"
          value={filter.priority !== undefined ? filter.priority : ''}
          onChange={handlePriorityChange}
          options={priorityOptions}
          placeholder="All Priorities"
          fullWidth
        />

        <Select
          label="Assignee"
          value={filter.assignee_id || ''}
          onChange={handleAssigneeChange}
          options={assigneeOptions}
          placeholder="All Assignees"
          fullWidth
        />

        <Select
          label="Sort by"
          value={sort}
          onChange={(value) => onSortChange(value as TaskSort)}
          options={sortOptions}
          fullWidth
        />

        {hasActiveFilters && (
          <div className="task-filter-controls-clear">
            <Button variant="secondary" size="sm" onClick={onClearFilters}>
              Clear Filters
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default TaskFilterControls;

