/**
 * User-related type definitions for ToDoLo
 *
 * These types correspond to the users table in the database schema.
 * All fields match the database schema constraints and types.
 */

export interface User {
  /** UUID primary key */
  id: string;

  /** Unique email address for authentication and notifications */
  email: string;

  /** Bcrypt hash of user password (never exposed in responses) */
  password_hash: string;

  /** Optional first name (max 100 characters) */
  first_name: string | null;

  /** Optional last name (max 100 characters) */
  last_name: string | null;

  /** Account creation timestamp */
  created_at: Date;

  /** Last account modification timestamp */
  updated_at: Date;
}

export interface UserResponse {
  /** UUID primary key */
  id: string;

  /** Unique email address */
  email: string;

  /** Optional first name */
  first_name: string | null;

  /** Optional last name */
  last_name: string | null;

  /** Account creation timestamp */
  created_at: Date;

  /** Last account modification timestamp */
  updated_at: Date;
}

export interface CreateUserRequest {
  /** Valid email address, must be unique */
  email: string;

  /** Password (minimum 8 characters with complexity requirements) */
  password: string;

  /** Optional first name */
  first_name?: string;

  /** Optional last name */
  last_name?: string;
}

export interface UpdateUserRequest {
  /** Optional first name update */
  first_name?: string;

  /** Optional last name update */
  last_name?: string;
}

export interface UserLoginRequest {
  /** User email */
  email: string;

  /** User password */
  password: string;
}

/**
 * Database row representation (matches PostgreSQL schema exactly)
 */
export interface UserRow {
  id: string;
  email: string;
  password_hash: string;
  first_name: string | null;
  last_name: string | null;
  created_at: Date;
  updated_at: Date;
}

/**
 * Converts a database row to a User interface
 */
export function userFromRow(row: UserRow): User {
  return {
    id: row.id,
    email: row.email,
    password_hash: row.password_hash,
    first_name: row.first_name,
    last_name: row.last_name,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

/**
 * Converts a User to a UserResponse (excludes sensitive data)
 */
export function userToResponse(user: User): UserResponse {
  return {
    id: user.id,
    email: user.email,
    first_name: user.first_name,
    last_name: user.last_name,
    created_at: user.created_at,
    updated_at: user.updated_at,
  };
}
