# ToDoLo Database Schema Documentation

## Overview

ToDoLo uses PostgreSQL as its primary database with a schema designed to support dependency-driven task management. The database is structured to enable the unique "Focus Mode" functionality while maintaining extensibility for future features like encryption and team collaboration.

## Core Tables

### Users Table

**Purpose**: Stores user account information for authentication and authorization.

**Schema**:

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  first_name VARCHAR(100),
  last_name VARCHAR(100),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

**Fields**:

- `id`: Primary key, UUID for distributed system compatibility
- `email`: Unique user email for authentication and notifications
- `password_hash`: Bcrypt hash of user password
- `first_name`: User's first name (nullable for privacy)
- `last_name`: User's last name (nullable for privacy)
- `created_at`: Account creation timestamp
- `updated_at`: Last account modification timestamp

**Indexes**:

- Primary key index on `id` (automatic)
- Unique index on `email` (automatic from UNIQUE constraint)

**Relationships**:

- Referenced by `projects.owner_id` (CASCADE on delete)
- Referenced by `tasks.assignee_id` (SET NULL on delete)

**Future Extensions**:

- Will support MFA tokens
- May include encryption key references (deferred)

### Projects Table

**Purpose**: Containers for organizing tasks into logical workspaces. Projects can be archived to hide completed work.

**Schema**:

```sql
CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  owner_id UUID REFERENCES users(id) ON DELETE CASCADE,
  is_archived BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

**Fields**:

- `id`: Primary key, UUID
- `name`: Project display name (required, 1-255 characters)
- `description`: Optional project description
- `owner_id`: Reference to project owner (CASCADE delete)
- `is_archived`: Flag for hiding completed/archived projects
- `created_at`: Project creation timestamp
- `updated_at`: Last project modification timestamp

**Indexes**:

- Primary key index on `id` (automatic)
- Index on `owner_id` for user project queries
- Index on `is_archived` for filtering active projects
- Composite index on `(owner_id, is_archived)` for common query patterns

**Relationships**:

- References `users.id` as owner (CASCADE delete)
- Referenced by `tasks.project_id` (CASCADE delete)

**Business Logic**:

- Archive functionality allows hiding projects from main views
- Owner relationship enables access control
- CASCADE delete ensures tasks are removed when projects are deleted

**Future Extensions**:

- Will support team/organization relationships
- May include project-level encryption keys (deferred)

### Tasks Table

**Purpose**: Core entity representing individual tasks in the dependency graph. Designed for future extension with parent-child relationships.

**Schema**:

```sql
CREATE TABLE tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(500) NOT NULL,
  description TEXT,
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  assignee_id UUID REFERENCES users(id) ON DELETE SET NULL,
  priority INTEGER DEFAULT 3 CHECK (priority >= 1 AND priority <= 4),
  status VARCHAR(50) DEFAULT 'todo' CHECK (status IN ('todo', 'in_progress', 'done', 'cancelled')),
  deadline TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

**Fields**:

- `id`: Primary key, UUID
- `title`: Task title (required, 1-500 characters)
- `description`: Optional detailed task description
- `project_id`: Parent project reference (CASCADE delete)
- `assignee_id`: Assigned user (SET NULL on user deletion)
- `priority`: Task priority (1=Low, 2=Medium, 3=High, 4=Urgent)
- `status`: Task status enumeration
- `deadline`: Optional completion deadline
- `created_at`: Task creation timestamp
- `updated_at`: Last task modification timestamp

**Constraints**:

- `priority` must be between 1 and 4 (CHECK constraint)
- `status` must be one of valid values (CHECK constraint)

**Indexes**:

- Primary key index on `id` (automatic)
- Index on `project_id` for project task queries
- Index on `assignee_id` for user task queries
- Index on `status` for status-based filtering
- Index on `priority` for priority-based sorting
- Index on `deadline` for deadline-based queries
- Composite index on `(project_id, status)` for common query patterns
- Composite index on `(project_id, status, priority)` for Focus Mode queries

**Relationships**:

- References `projects.id` (CASCADE delete)
- References `users.id` as assignee (SET NULL delete)

**Business Logic**:

- Priority system supports future inheritance calculations
- Status enumeration enables workflow management
- Foreign key behaviors prevent orphaned records

## Entity Relationship Diagram

```
┌─────────┐       ┌────────────┐       ┌─────────┐
│  Users  │       │  Projects  │       │  Tasks  │
├─────────┤       ├────────────┤       ├─────────┤
│ id (PK) │◄──────┤ owner_id   │◄──────┤ project │
│ email   │       │ id (PK)    │       │ _id     │
│ ...     │       │ name       │       │ id (PK) │
└─────────┘       │ ...        │       │ title   │
                  └────────────┘       │ ...     │
                                       │ assignee│
                                       │ _id     │
                                       └─────────┘
                                              ▲
                                              │
                                              │
                                       ┌─────────────┐
                                       │Task          │
                                       │Dependencies  │
                                       │(Sprint 3)    │
                                       │             │
                                       │parent_task_id│
                                       │child_task_id │
                                       └─────────────┘
```

## Foreign Key Cascade Behaviors

### Users → Projects (CASCADE)

- **Behavior**: When a user is deleted, all their projects are deleted
- **Rationale**: Projects are owned by users; orphaned projects don't make sense
- **Impact**: Also cascades to tasks within those projects

### Projects → Tasks (CASCADE)

- **Behavior**: When a project is deleted, all tasks within it are deleted
- **Rationale**: Tasks cannot exist outside of projects
- **Impact**: Maintains referential integrity

### Users → Tasks (SET NULL)

- **Behavior**: When a user is deleted, assigned tasks remain but assignee is cleared
- **Rationale**: Preserves task history while allowing reassignment
- **Impact**: Tasks become unassigned but remain intact

## Index Strategy

### Query Pattern Optimization

The index strategy is designed to support common query patterns in ToDoLo:

1. **User Project Queries**: `owner_id` index for listing user's projects
2. **Active Project Filtering**: `is_archived` index for hiding archived projects
3. **Combined User+Archive Queries**: Composite `(owner_id, is_archived)` index
4. **Project Task Queries**: `project_id` index for listing project tasks
5. **User Task Queries**: `assignee_id` index for user's assigned tasks
6. **Status Filtering**: `status` index for workflow queries
7. **Priority Sorting**: `priority` index for task ordering
8. **Deadline Queries**: `deadline` index for time-based filtering
9. **Focus Mode Queries**: Composite `(project_id, status, priority)` index

### Performance Considerations

- UUID primary keys provide good distribution for b-tree indexes
- Composite indexes optimize common multi-column WHERE clauses
- Foreign key indexes (automatic) support referential integrity checks
- Index balance considers write vs read performance trade-offs

## Migration History

### Migration Files

1. **1763891603439_create-users-table.sql**
   - Creates users table with authentication fields
   - Establishes foundation for user management

2. **1763892076011_create-projects-table.sql**
   - Creates projects table with ownership and archiving
   - Adds comprehensive indexing for project queries

3. **1763892140862_create-tasks-table.sql**
   - Creates tasks table with full schema and constraints
   - Implements extensive indexing for query optimization

### Migration Commands

```bash
# Run all pending migrations
npm run migrate:up

# Rollback last migration
npm run migrate:down

# Create new migration
npm run migrate:create migration_name

# Check migration status
npm run migrate:status
```

## Future Schema Extensions

### Sprint 3: Dependency System

**Task Dependencies Table**:

```sql
CREATE TABLE task_dependencies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  child_task_id UUID REFERENCES tasks(id) ON DELETE CASCADE,
  parent_task_id UUID REFERENCES tasks(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(child_task_id, parent_task_id),
  CHECK (child_task_id != parent_task_id)
);
```

**Tasks Table Extensions**:

- `parent_count INTEGER DEFAULT 0`
- `has_unfinished_dependencies BOOLEAN DEFAULT FALSE`

**Additional Indexes**:

- Index on `task_dependencies(child_task_id)`
- Index on `task_dependencies(parent_task_id)`
- Composite index on `task_dependencies(child_task_id, parent_task_id)`

### Encryption Architecture (Deferred)

**Design Considerations**:

- Text fields (title, description) can be encrypted without schema changes
- UUID relationships remain unencrypted for query performance
- Encryption keys stored separately (not in core tables)
- Current schema does not block encryption implementation

### Teams and Organizations (Future)

**Additional Tables Needed**:

- `organizations`
- `organization_members`
- `project_members` (extends single-owner model)
- `team_permissions`

**Schema Modifications**:

- Projects table may gain `organization_id` field
- Tasks table may support multiple assignees
- Additional foreign key relationships for access control

### Advanced Features (Future)

**Potential Extensions**:

- Task tags/categories
- Time tracking fields
- File attachments references
- Notification preferences
- Audit logging tables

## Environment Configuration

### Required Environment Variables

```bash
# Database connection
DATABASE_URL=postgresql://username:password@host:port/database

# Optional pool configuration
DB_POOL_MIN=2
DB_POOL_MAX=10
DB_CONNECTION_TIMEOUT=10000
DB_IDLE_TIMEOUT=30000
```

### Health Check Endpoints

- `GET /health` - Basic service health
- `GET /health/db` - Database connectivity check
- `GET /health/ready` - Full readiness with database validation

## Data Validation Rules

### Users

- Email: Valid email format, unique, required
- Password: Minimum complexity (enforced in application)
- Names: Optional, 100 characters max each

### Projects

- Name: Required, 1-255 characters
- Description: Optional, unlimited length
- Owner: Must reference existing user

### Tasks

- Title: Required, 1-500 characters
- Description: Optional, unlimited length
- Project: Must reference existing project
- Assignee: Optional, must reference existing user if provided
- Priority: 1-4 (Low to Urgent)
- Status: Must be one of: 'todo', 'in_progress', 'done', 'cancelled'
- Deadline: Optional, future date recommended

## Backup and Recovery

### Docker Volume Persistence

- Database data stored in `postgres_data` Docker volume
- Volume persists across container restarts
- Manual backup: `docker run --rm -v todolou_postgres_data:/data -v $(pwd)/backup:/backup postgres:15 tar czf /backup/db_backup.tar.gz -C /data .`

### Migration Rollback

- All migrations include down scripts for rollback
- Test rollbacks on development data before production use
- Maintain backup before running migrations in production

## Performance Considerations

### Connection Pooling

- Minimum 2, maximum 10 connections (configurable)
- Connection timeout: 10 seconds
- Idle timeout: 30 seconds

### Query Optimization

- Comprehensive indexing strategy implemented
- UUID primary keys for good index distribution
- Foreign key constraints indexed automatically
- Composite indexes for common query patterns

### Monitoring

- Health check endpoints provide connection pool statistics
- Database connectivity validated on startup
- Schema integrity checked via health endpoints

---

**Last Updated**: November 23, 2025
**Schema Version**: 1.0.0
**Migration Count**: 3
