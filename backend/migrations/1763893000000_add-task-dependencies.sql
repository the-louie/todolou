-- Up Migration
-- TD-011: Add task dependency relationship support
-- This migration adds the task_dependencies table and extends the tasks table
-- with computed columns for dependency tracking.

-- Create task_dependencies table for storing parent-child task relationships
-- Uses Adjacency List pattern for hierarchical dependency storage
CREATE TABLE task_dependencies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  child_task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  parent_task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  -- Prevent duplicate relationships
  UNIQUE(child_task_id, parent_task_id),
  -- Prevent self-references (task depending on itself)
  CHECK (child_task_id != parent_task_id)
);

-- Indexes for query performance
-- Index for finding all parent dependencies of a task (used in Focus Mode)
CREATE INDEX idx_task_dependencies_child ON task_dependencies(child_task_id);

-- Index for finding all child tasks that depend on a task (used for cascade updates)
CREATE INDEX idx_task_dependencies_parent ON task_dependencies(parent_task_id);

-- Composite index for existence checks and duplicate prevention
CREATE INDEX idx_task_dependencies_both ON task_dependencies(child_task_id, parent_task_id);

-- Add computed columns to tasks table for performance optimization
-- These columns are maintained by application logic (not database triggers in MVP)
-- parent_count: Number of direct parent dependencies (for quick root task filtering)
ALTER TABLE tasks ADD COLUMN parent_count INTEGER NOT NULL DEFAULT 0;

-- has_unfinished_dependencies: Whether task has any unfinished parent dependencies
-- (for quick Focus Mode filtering without recursive queries)
ALTER TABLE tasks ADD COLUMN has_unfinished_dependencies BOOLEAN NOT NULL DEFAULT FALSE;

-- Index on parent_count for filtering root tasks (tasks with no dependencies)
CREATE INDEX idx_tasks_parent_count ON tasks(parent_count);

-- Index on has_unfinished_dependencies for Focus Mode queries
CREATE INDEX idx_tasks_has_unfinished_dependencies ON tasks(has_unfinished_dependencies);

-- Composite index for common Focus Mode query pattern
-- (finding actionable tasks: has_unfinished_dependencies = FALSE AND status != 'done')
CREATE INDEX idx_tasks_actionable ON tasks(has_unfinished_dependencies, status)
WHERE has_unfinished_dependencies = FALSE AND status != 'done';

-- Down Migration
-- Rollback all changes in reverse order

DROP INDEX IF EXISTS idx_tasks_actionable;
DROP INDEX IF EXISTS idx_tasks_has_unfinished_dependencies;
DROP INDEX IF EXISTS idx_tasks_parent_count;

ALTER TABLE tasks DROP COLUMN IF EXISTS has_unfinished_dependencies;
ALTER TABLE tasks DROP COLUMN IF EXISTS parent_count;

DROP INDEX IF EXISTS idx_task_dependencies_both;
DROP INDEX IF EXISTS idx_task_dependencies_parent;
DROP INDEX IF EXISTS idx_task_dependencies_child;

DROP TABLE IF EXISTS task_dependencies;

