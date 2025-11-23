/**
 * Project-related type definitions for ToDoLo
 *
 * These types correspond to the projects table in the database schema.
 * All fields match the database schema constraints and types.
 */

import { UserResponse } from './user.types.js';

export interface Project {
  /** UUID primary key */
  id: string;

  /** Project display name (required, 1-255 characters) */
  name: string;

  /** Optional project description */
  description: string | null;

  /** Reference to project owner */
  owner_id: string;

  /** Flag for hiding completed/archived projects */
  is_archived: boolean;

  /** Project creation timestamp */
  created_at: Date;

  /** Last project modification timestamp */
  updated_at: Date;
}

export interface ProjectResponse {
  /** UUID primary key */
  id: string;

  /** Project display name */
  name: string;

  /** Optional project description */
  description: string | null;

  /** Reference to project owner */
  owner_id: string;

  /** Flag for hiding completed/archived projects */
  is_archived: boolean;

  /** Project creation timestamp */
  created_at: Date;

  /** Last project modification timestamp */
  updated_at: Date;

  /** Populated owner information (optional, for detailed responses) */
  owner?: UserResponse;

  /** Task count (optional, for list responses) */
  task_count?: number;
}

export interface CreateProjectRequest {
  /** Project display name (required, 1-255 characters) */
  name: string;

  /** Optional project description */
  description?: string;
}

export interface UpdateProjectRequest {
  /** Updated project name */
  name?: string;

  /** Updated project description */
  description?: string;

  /** Archive/unarchive project */
  is_archived?: boolean;
}

export interface ProjectWithOwner extends Project {
  /** Owner user information */
  owner: UserResponse;
}

export interface ProjectListResponse {
  /** Array of projects */
  projects: ProjectResponse[];

  /** Total count of projects */
  total: number;

  /** Current page (for pagination) */
  page?: number;

  /** Items per page (for pagination) */
  limit?: number;
}

/**
 * Database row representation (matches PostgreSQL schema exactly)
 */
export interface ProjectRow {
  id: string;
  name: string;
  description: string | null;
  owner_id: string;
  is_archived: boolean;
  created_at: Date;
  updated_at: Date;
}

/**
 * Converts a database row to a Project interface
 */
export function projectFromRow(row: ProjectRow): Project {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    owner_id: row.owner_id,
    is_archived: row.is_archived,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

/**
 * Converts a Project to a ProjectResponse (excludes sensitive data if any)
 */
export function projectToResponse(project: Project): ProjectResponse {
  return {
    id: project.id,
    name: project.name,
    description: project.description,
    owner_id: project.owner_id,
    is_archived: project.is_archived,
    created_at: project.created_at,
    updated_at: project.updated_at,
  };
}

/**
 * Project statistics for dashboard/analytics
 */
export interface ProjectStats {
  /** Total number of projects */
  total_projects: number;

  /** Number of active (non-archived) projects */
  active_projects: number;

  /** Number of archived projects */
  archived_projects: number;

  /** Total tasks across all projects */
  total_tasks: number;

  /** Completed tasks across all projects */
  completed_tasks: number;
}
