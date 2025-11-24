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

**Purpose**: Core entity representing individual tasks in the dependency graph. Supports parent-child relationships through the task_dependencies table.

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
  parent_count INTEGER NOT NULL DEFAULT 0,
  has_unfinished_dependencies BOOLEAN NOT NULL DEFAULT FALSE,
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
- `parent_count`: Number of direct parent dependencies (computed column, maintained by application logic)
- `has_unfinished_dependencies`: Whether task has any unfinished parent dependencies (computed column, maintained by application logic)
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
- Index on `parent_count` for filtering root tasks (tasks with no dependencies)
- Index on `has_unfinished_dependencies` for Focus Mode queries
- Composite index on `(project_id, status)` for common query patterns
- Composite index on `(project_id, status, priority)` for Focus Mode queries
- Partial composite index on `(has_unfinished_dependencies, status)` WHERE `has_unfinished_dependencies = FALSE AND status != 'done'` for actionable task queries

**Relationships**:

- References `projects.id` (CASCADE delete)
- References `users.id` as assignee (SET NULL delete)
- Self-referential through `task_dependencies` table (parent-child relationships)

**Business Logic**:

- Priority system supports future inheritance calculations
- Status enumeration enables workflow management
- Foreign key behaviors prevent orphaned records
- `parent_count` and `has_unfinished_dependencies` are maintained by application logic (not database triggers in MVP)
- Computed columns optimize Focus Mode queries by avoiding expensive recursive queries

### Task Dependencies Table

**Purpose**: Stores parent-child relationships between tasks, enabling ToDoLo's core dependency management system. Uses Adjacency List pattern for hierarchical storage.

**Schema**:

```sql
CREATE TABLE task_dependencies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  child_task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  parent_task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(child_task_id, parent_task_id),
  CHECK (child_task_id != parent_task_id)
);
```

**Fields**:

- `id`: Primary key, UUID
- `child_task_id`: Task that depends on parent (CASCADE delete)
- `parent_task_id`: Task that child depends on (CASCADE delete)
- `created_at`: When the dependency relationship was created

**Constraints**:

- `UNIQUE(child_task_id, parent_task_id)`: Prevents duplicate relationships
- `CHECK (child_task_id != parent_task_id)`: Prevents self-references (task depending on itself)
- Foreign keys ensure both tasks exist and are cleaned up on deletion

**Indexes**:

- Primary key index on `id` (automatic)
- Index on `child_task_id` for finding all parent dependencies of a task
- Index on `parent_task_id` for finding all child tasks that depend on a task
- Composite index on `(child_task_id, parent_task_id)` for existence checks and duplicate prevention

**Relationships**:

- References `tasks.id` as child (CASCADE delete)
- References `tasks.id` as parent (CASCADE delete)
- Self-referential relationship (both foreign keys reference same table)

**Business Logic**:

- Dependencies must be within the same project (enforced by application logic)
- Circular dependencies are prevented by application logic (not database constraint)
- Maximum depth of 16 levels enforced by application logic
- CASCADE delete ensures dependencies are cleaned up when tasks are deleted
- Adjacency List pattern enables efficient queries for direct relationships

**Design Decision**:

- **Chosen Approach**: Adjacency List pattern
- **Rationale**: Simple, flexible, good balance of simplicity and performance for MVP
- **Alternative Considered**: Closure Table (better for very deep hierarchies but more complex)
- **Future Enhancement**: Consider Closure Table if performance becomes issue with very large dependency trees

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
                                       │ parent_ │
                                       │ count   │
                                       │ has_un- │
                                       │ finished│
                                       │ _deps   │
                                       └─────────┘
                                              ▲
                                              │
                                              │
                                       ┌─────────────┐
                                       │Task          │
                                       │Dependencies  │
                                       ├─────────────┤
                                       │ id (PK)     │
                                       │ child_task_ │
                                       │ id (FK)     │
                                       │ parent_task_│
                                       │ id (FK)     │
                                       │ created_at  │
                                       └─────────────┘
```

**Relationship Semantics**:

- One task can have multiple parent dependencies (many-to-one from child perspective)
- One task can have multiple child dependencies (one-to-many from parent perspective)
- Tasks form a directed acyclic graph (DAG) structure
- Root tasks have `parent_count = 0` and `has_unfinished_dependencies = FALSE`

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

### Tasks → Task Dependencies (CASCADE)

- **Behavior**: When a task is deleted, all its dependency relationships (both as parent and child) are deleted
- **Rationale**: Dependencies cannot exist without tasks; maintains referential integrity
- **Impact**: Deleting a task removes all its dependency relationships automatically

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
10. **Root Task Filtering**: `parent_count` index for finding tasks with no dependencies
11. **Actionable Task Queries**: `has_unfinished_dependencies` index for Focus Mode filtering
12. **Dependency Parent Queries**: `task_dependencies.child_task_id` index for finding all parents
13. **Dependency Child Queries**: `task_dependencies.parent_task_id` index for finding all children
14. **Dependency Existence Checks**: Composite `(child_task_id, parent_task_id)` index
15. **Actionable Task Optimization**: Partial index on `(has_unfinished_dependencies, status)` for actionable queries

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

4. **1763893000000_add-task-dependencies.sql**
   - Creates task_dependencies table for parent-child relationships
   - Adds computed columns to tasks table (parent_count, has_unfinished_dependencies)
   - Implements indexes for dependency queries and Focus Mode optimization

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

### Sprint 3: Dependency System (Implemented)

**Task Dependencies Table**: ✅ Implemented

**Tasks Table Extensions**: ✅ Implemented

**Additional Indexes**: ✅ Implemented

See Task Dependencies Table section above for full details.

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
- Parent Count: Integer, maintained by application logic (default: 0)
- Has Unfinished Dependencies: Boolean, maintained by application logic (default: FALSE)

### Task Dependencies

- Child Task: Must reference existing task (CASCADE delete)
- Parent Task: Must reference existing task (CASCADE delete)
- Uniqueness: Cannot create duplicate (child_task_id, parent_task_id) relationships
- Self-Reference: Cannot create dependency where child_task_id = parent_task_id
- Project Boundary: Both tasks must be in same project (enforced by application logic)
- Circular Dependencies: Prevented by application logic (not database constraint)
- Maximum Depth: 16 levels of ancestry (enforced by application logic)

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

## Dependency System Design

### Adjacency List Pattern

ToDoLo uses the Adjacency List pattern for storing task dependencies. This approach stores direct parent-child relationships in a separate table, requiring recursive queries for ancestor/descendant traversal.

**Advantages**:
- Simple to understand and implement
- Flexible for ToDoLo's dependency needs
- Good balance of simplicity and performance for typical project sizes
- Easier to maintain and debug
- Sufficient for MVP requirements (up to 16 levels depth)

**Trade-offs**:
- Requires recursive queries for ancestor/descendant traversal
- Performance acceptable for typical project sizes (hundreds of tasks)
- Can be optimized with proper indexes and computed columns
- Future enhancement: Consider Closure Table if performance becomes issue with very large dependency trees

### Computed Columns Strategy

The `parent_count` and `has_unfinished_dependencies` columns are denormalized for performance optimization:

- **parent_count**: Allows quick filtering of root tasks (parent_count = 0) without joins
- **has_unfinished_dependencies**: Allows quick Focus Mode filtering without recursive queries

These columns are maintained by application logic (not database triggers in MVP). When dependencies are created, updated, or deleted, the application updates these columns accordingly.

**Future Enhancement**: Database triggers could automatically maintain these columns, reducing application complexity.

### Query Patterns

**Finding Root Tasks** (tasks with no dependencies):
```sql
SELECT * FROM tasks WHERE parent_count = 0;
```

**Finding Actionable Tasks** (Focus Mode):
```sql
SELECT * FROM tasks
WHERE has_unfinished_dependencies = FALSE
  AND status != 'done';
```

**Finding All Parents of a Task**:
```sql
SELECT t.* FROM tasks t
JOIN task_dependencies td ON t.id = td.parent_task_id
WHERE td.child_task_id = $1;
```

**Finding All Children of a Task**:
```sql
SELECT t.* FROM tasks t
JOIN task_dependencies td ON t.id = td.child_task_id
WHERE td.parent_task_id = $1;
```

**Finding All Ancestors** (recursive query):
```sql
WITH RECURSIVE ancestors AS (
  SELECT parent_task_id FROM task_dependencies WHERE child_task_id = $1
  UNION
  SELECT td.parent_task_id FROM task_dependencies td
  JOIN ancestors a ON td.child_task_id = a.parent_task_id
)
SELECT t.* FROM tasks t JOIN ancestors a ON t.id = a.parent_task_id;
```

---

**Last Updated**: November 23, 2025
**Schema Version**: 2.0.0
**Migration Count**: 4
