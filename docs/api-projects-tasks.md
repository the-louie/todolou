# ToDoLo Projects and Tasks API Documentation

## Overview

The Projects and Tasks API provides complete CRUD operations for managing projects and their associated tasks. All endpoints require authentication and enforce ownership-based access control.

### Base URL

```
/api
```

### Authentication

All endpoints require JWT authentication. Include the token in the Authorization header or as an HTTP-only cookie.

### Project Ownership

Users can only access projects they own. Task operations are restricted to tasks within the user's projects.

---

## Projects API

### GET /api/projects

Get all projects for the authenticated user.

#### Query Parameters

- `includeArchived` (boolean, optional): Include archived projects (default: false)
- `page` (number, optional): Page number for pagination (1-based)
- `limit` (number, optional): Items per page (default: 20)

#### Response

**Status**: `200 OK`

```json
{
  "projects": [
    {
      "id": "660e8400-e29b-41d4-a716-446655440001",
      "name": "Project Alpha",
      "description": "First project",
      "owner_id": "550e8400-e29b-41d4-a716-446655440000",
      "is_archived": false,
      "created_at": "2025-11-23T10:30:00.000Z",
      "updated_at": "2025-11-23T10:30:00.000Z"
    }
  ],
  "total": 1,
  "page": 1,
  "limit": 20
}
```

---

### GET /api/projects/stats

Get project statistics for the authenticated user.

#### Response

**Status**: `200 OK`

```json
{
  "message": "Project statistics retrieved successfully",
  "data": {
    "total_projects": 5,
    "active_projects": 3,
    "archived_projects": 2,
    "total_tasks": 25,
    "completed_tasks": 15
  },
  "timestamp": "2025-11-23T10:30:00.000Z"
}
```

---

### POST /api/projects

Create a new project.

#### Request Body

```json
{
  "name": "New Project",
  "description": "Project description"
}
```

**Field Requirements**:

- `name` (string, required): 1-255 characters
- `description` (string, optional): 0-10000 characters

#### Response

**Status**: `201 Created`

```json
{
  "message": "Project created successfully",
  "data": {
    "id": "660e8400-e29b-41d4-a716-446655440001",
    "name": "New Project",
    "description": "Project description",
    "owner_id": "550e8400-e29b-41d4-a716-446655440000",
    "is_archived": false,
    "created_at": "2025-11-23T10:30:00.000Z",
    "updated_at": "2025-11-23T10:30:00.000Z"
  },
  "timestamp": "2025-11-23T10:30:00.000Z"
}
```

#### Error Responses

**400 Bad Request** - Validation Error:

```json
{
  "error": "ValidationError",
  "message": "Input validation failed",
  "timestamp": "2025-11-23T10:30:00.000Z",
  "errors": [
    {
      "field": "name",
      "message": "Project name is required"
    }
  ]
}
```

---

### GET /api/projects/:id

Get a specific project by ID.

#### Path Parameters

- `id` (string, required): Project UUID

#### Response

**Status**: `200 OK`

```json
{
  "id": "660e8400-e29b-41d4-a716-446655440001",
  "name": "Project Alpha",
  "description": "First project",
  "owner_id": "550e8400-e29b-41d4-a716-446655440000",
  "is_archived": false,
  "created_at": "2025-11-23T10:30:00.000Z",
  "updated_at": "2025-11-23T10:30:00.000Z"
}
```

#### Error Responses

**404 Not Found**:

```json
{
  "error": "NotFound",
  "message": "Project not found",
  "timestamp": "2025-11-23T10:30:00.000Z"
}
```

---

### PUT /api/projects/:id

Update a project.

#### Path Parameters

- `id` (string, required): Project UUID

#### Request Body

```json
{
  "name": "Updated Project Name",
  "description": "Updated description",
  "is_archived": false
}
```

#### Response

**Status**: `200 OK`

```json
{
  "message": "Project updated successfully",
  "data": {
    "id": "660e8400-e29b-41d4-a716-446655440001",
    "name": "Updated Project Name",
    "description": "Updated description",
    "owner_id": "550e8400-e29b-41d4-a716-446655440000",
    "is_archived": false,
    "created_at": "2025-11-23T10:30:00.000Z",
    "updated_at": "2025-11-23T10:30:00.000Z"
  },
  "timestamp": "2025-11-23T10:30:00.000Z"
}
```

---

### DELETE /api/projects/:id

Delete/archive a project.

#### Path Parameters

- `id` (string, required): Project UUID

#### Query Parameters

- `softDelete` (boolean, optional): Archive instead of hard delete (default: true)

#### Response

**Status**: `200 OK`

```json
{
  "message": "Project archived successfully",
  "timestamp": "2025-11-23T10:30:00.000Z"
}
```

---

### PUT /api/projects/:id/archive

Archive a project.

#### Path Parameters

- `id` (string, required): Project UUID

#### Response

**Status**: `200 OK`

```json
{
  "message": "Project archived successfully",
  "data": {
    "id": "660e8400-e29b-41d4-a716-446655440001",
    "name": "Project Alpha",
    "is_archived": true,
    "updated_at": "2025-11-23T10:30:00.000Z"
  },
  "timestamp": "2025-11-23T10:30:00.000Z"
}
```

---

### PUT /api/projects/:id/unarchive

Unarchive a project.

#### Path Parameters

- `id` (string, required): Project UUID

#### Response

**Status**: `200 OK`

```json
{
  "message": "Project unarchived successfully",
  "data": {
    "id": "660e8400-e29b-41d4-a716-446655440001",
    "name": "Project Alpha",
    "is_archived": false,
    "updated_at": "2025-11-23T10:30:00.000Z"
  },
  "timestamp": "2025-11-23T10:30:00.000Z"
}
```

---

## Tasks API

### GET /api/projects/:projectId/tasks

Get all tasks for a project.

#### Path Parameters

- `projectId` (string, required): Project UUID

#### Query Parameters

- `status` (string, optional): Filter by task status
- `priority` (number, optional): Filter by priority (1-4)
- `assignee_id` (string, optional): Filter by assignee
- `page` (number, optional): Page number (default: 1)
- `limit` (number, optional): Items per page (default: 20)

#### Response

**Status**: `200 OK`

```json
{
  "tasks": [
    {
      "id": "770e8400-e29b-41d4-a716-446655440002",
      "title": "Implement authentication",
      "description": "Add JWT authentication system",
      "project_id": "660e8400-e29b-41d4-a716-446655440001",
      "assignee_id": "550e8400-e29b-41d4-a716-446655440000",
      "priority": 3,
      "status": "in_progress",
      "deadline": "2025-12-01T00:00:00.000Z",
      "created_at": "2025-11-23T10:30:00.000Z",
      "updated_at": "2025-11-23T10:30:00.000Z"
    }
  ],
  "total": 1,
  "page": 1,
  "limit": 20
}
```

---

### POST /api/projects/:projectId/tasks

Create a new task in a project.

#### Path Parameters

- `projectId` (string, required): Project UUID

#### Request Body

```json
{
  "title": "New Task",
  "description": "Task description",
  "assignee_id": "550e8400-e29b-41d4-a716-446655440000",
  "priority": 3,
  "status": "todo",
  "deadline": "2025-12-01T00:00:00.000Z"
}
```

**Field Requirements**:

- `title` (string, required): 1-500 characters
- `description` (string, optional): 0-10000 characters
- `assignee_id` (string, optional): User UUID
- `priority` (number, optional): 1-4 (default: 3)
- `status` (string, optional): 'todo', 'in_progress', 'done', 'cancelled' (default: 'todo')
- `deadline` (string, optional): ISO date string, must be future

#### Response

**Status**: `201 Created`

```json
{
  "message": "Task created successfully",
  "data": {
    "id": "770e8400-e29b-41d4-a716-446655440002",
    "title": "New Task",
    "description": "Task description",
    "project_id": "660e8400-e29b-41d4-a716-446655440001",
    "assignee_id": "550e8400-e29b-41d4-a716-446655440000",
    "priority": 3,
    "status": "todo",
    "deadline": "2025-12-01T00:00:00.000Z",
    "created_at": "2025-11-23T10:30:00.000Z",
    "updated_at": "2025-11-23T10:30:00.000Z"
  },
  "timestamp": "2025-11-23T10:30:00.000Z"
}
```

---

### GET /api/tasks/:id

Get a specific task by ID.

#### Path Parameters

- `id` (string, required): Task UUID

#### Response

**Status**: `200 OK`

```json
{
  "id": "770e8400-e29b-41d4-a716-446655440002",
  "title": "Implement authentication",
  "description": "Add JWT authentication system",
  "project_id": "660e8400-e29b-41d4-a716-446655440001",
  "assignee_id": "550e8400-e29b-41d4-a716-446655440000",
  "priority": 3,
  "status": "in_progress",
  "deadline": "2025-12-01T00:00:00.000Z",
  "created_at": "2025-11-23T10:30:00.000Z",
  "updated_at": "2025-11-23T10:30:00.000Z"
}
```

---

### PUT /api/tasks/:id

Update a task.

#### Path Parameters

- `id` (string, required): Task UUID

#### Request Body

```json
{
  "title": "Updated Task Title",
  "description": "Updated description",
  "status": "done",
  "priority": 4
}
```

#### Response

**Status**: `200 OK`

```json
{
  "message": "Task updated successfully",
  "data": {
    "id": "770e8400-e29b-41d4-a716-446655440002",
    "title": "Updated Task Title",
    "status": "done",
    "priority": 4,
    "updated_at": "2025-11-23T10:35:00.000Z"
  },
  "timestamp": "2025-11-23T10:35:00.000Z"
}
```

---

### DELETE /api/tasks/:id

Delete a task.

#### Path Parameters

- `id` (string, required): Task UUID

#### Response

**Status**: `200 OK`

```json
{
  "message": "Task deleted successfully",
  "timestamp": "2025-11-23T10:30:00.000Z"
}
```

---

### PUT /api/tasks/:id/status

Update task status.

#### Path Parameters

- `id` (string, required): Task UUID

#### Request Body

```json
{
  "status": "done"
}
```

#### Response

**Status**: `200 OK`

```json
{
  "message": "Task status updated successfully",
  "data": {
    "id": "770e8400-e29b-41d4-a716-446655440002",
    "status": "done",
    "updated_at": "2025-11-23T10:35:00.000Z"
  },
  "timestamp": "2025-11-23T10:35:00.000Z"
}
```

---

### PUT /api/tasks/:id/assign

Assign or unassign a task.

#### Path Parameters

- `id` (string, required): Task UUID

#### Request Body

```json
{
  "assignee_id": "550e8400-e29b-41d4-a716-446655440000"
}
```

To unassign, set `assignee_id` to `null`:

```json
{
  "assignee_id": null
}
```

#### Response

**Status**: `200 OK`

```json
{
  "message": "Task assigned successfully",
  "data": {
    "id": "770e8400-e29b-41d4-a716-446655440002",
    "assignee_id": "550e8400-e29b-41d4-a716-446655440000",
    "updated_at": "2025-11-23T10:35:00.000Z"
  },
  "timestamp": "2025-11-23T10:35:00.000Z"
}
```

---

### GET /api/tasks/assigned

Get tasks assigned to the authenticated user.

#### Query Parameters

- `status` (string, optional): Filter by status

#### Response

**Status**: `200 OK`

```json
{
  "tasks": [
    {
      "id": "770e8400-e29b-41d4-a716-446655440002",
      "title": "Implement authentication",
      "status": "in_progress",
      "project_id": "660e8400-e29b-41d4-a716-446655440001"
    }
  ],
  "total": 1,
  "page": 1,
  "limit": 1
}
```

---

### GET /api/tasks/overdue

Get overdue tasks for the authenticated user.

#### Response

**Status**: `200 OK`

```json
{
  "tasks": [
    {
      "id": "770e8400-e29b-41d4-a716-446655440002",
      "title": "Overdue Task",
      "deadline": "2025-11-20T00:00:00.000Z",
      "status": "todo"
    }
  ],
  "total": 1,
  "page": 1,
  "limit": 1
}
```

---

### GET /api/projects/:projectId/tasks/stats

Get task statistics for a project.

#### Path Parameters

- `projectId` (string, required): Project UUID

#### Response

**Status**: `200 OK`

```json
{
  "message": "Task statistics retrieved successfully",
  "data": {
    "total_tasks": 10,
    "tasks_by_status": {
      "todo": 5,
      "in_progress": 3,
      "done": 2,
      "cancelled": 0
    },
    "tasks_by_priority": {
      "1": 2,
      "2": 4,
      "3": 3,
      "4": 1
    },
    "overdue_tasks": 1,
    "due_today": 0,
    "due_this_week": 2
  },
  "timestamp": "2025-11-23T10:30:00.000Z"
}
```

---

## Data Types

### Priority Levels

- `1`: Low
- `2`: Medium
- `3`: High
- `4`: Urgent

### Task Statuses

- `todo`: To Do
- `in_progress`: In Progress
- `done`: Done
- `cancelled`: Cancelled

### Error Response Format

All error responses follow a consistent format:

```json
{
  "error": "ErrorType",
  "message": "Human-readable error message",
  "timestamp": "ISO 8601 timestamp",
  "details": {} // Optional, only in development
}
```

### Common Error Types

- `ValidationError`: Input validation failed
- `Unauthorized`: Authentication required
- `Forbidden`: Access denied (wrong project owner)
- `NotFound`: Resource not found
- `BadRequest`: Invalid request data

---

## Validation Rules

### Projects

- **Name**: Required, 1-255 characters
- **Description**: Optional, 0-10000 characters

### Tasks

- **Title**: Required, 1-500 characters
- **Description**: Optional, 0-10000 characters
- **Priority**: Optional, integer 1-4
- **Status**: Optional, one of: 'todo', 'in_progress', 'done', 'cancelled'
- **Deadline**: Optional, must be future date if provided
- **Assignee**: Optional, valid user UUID or null

---

## Access Control

### Project Ownership

- Users can only access projects they own (`owner_id`)
- All project operations check ownership before proceeding
- Task operations verify project ownership through task's project reference

### Task Access

- Tasks are accessible through their parent project ownership
- Cross-project task access is prevented
- Assignment operations don't bypass ownership checks

---

## Pagination

Endpoints supporting pagination use these parameters:

- `page`: Page number (1-based, default: 1)
- `limit`: Items per page (default: 20, max: 100)

Response includes pagination metadata:

```json
{
  "tasks": [...],
  "total": 150,
  "page": 1,
  "limit": 20
}
```

---

## Filtering

Task listing endpoints support filtering:

- `status`: Filter by task status
- `priority`: Filter by priority level (1-4)
- `assignee_id`: Filter by assigned user

Example: `GET /api/projects/123/tasks?status=done&priority=4`

---

## Task Dependencies API

### GET /api/tasks/:taskId/dependencies

Get all dependencies for a task (both parent and child dependencies).

#### Path Parameters

- `taskId` (UUID, required): Task ID

#### Response

**Status**: `200 OK`

```json
{
  "message": "Task dependencies retrieved successfully",
  "data": {
    "parents": [
      {
        "id": "660e8400-e29b-41d4-a716-446655440001",
        "title": "Parent Task",
        "status": "done",
        "priority": 3
      }
    ],
    "children": [
      {
        "id": "660e8400-e29b-41d4-a716-446655440002",
        "title": "Child Task",
        "status": "todo",
        "priority": 2
      }
    ]
  },
  "timestamp": "2025-11-23T10:30:00.000Z"
}
```

#### Error Responses

- `404 Not Found`: Task not found or access denied

---

### POST /api/tasks/:taskId/dependencies

Create a new dependency relationship (add a parent dependency to a task).

#### Path Parameters

- `taskId` (UUID, required): Child task ID (task that will depend on parent)

#### Request Body

```json
{
  "parent_task_id": "660e8400-e29b-41d4-a716-446655440001"
}
```

#### Response

**Status**: `201 Created`

```json
{
  "message": "Dependency created successfully",
  "data": {
    "id": "770e8400-e29b-41d4-a716-446655440003",
    "child_task_id": "660e8400-e29b-41d4-a716-446655440002",
    "parent_task_id": "660e8400-e29b-41d4-a716-446655440001",
    "created_at": "2025-11-23T10:30:00.000Z"
  },
  "timestamp": "2025-11-23T10:30:00.000Z"
}
```

#### Error Responses

- `400 Bad Request`: Invalid input, tasks in different projects, maximum depth exceeded, or self-reference
- `404 Not Found`: Task not found or access denied
- `409 Conflict`: Circular dependency detected or dependency already exists

#### Circular Dependency Error Example

```json
{
  "error": "Conflict",
  "message": "Circular dependency detected. Cycle path: task-1 -> task-2 -> task-1",
  "timestamp": "2025-11-23T10:30:00.000Z"
}
```

---

### DELETE /api/tasks/:taskId/dependencies/:parentId

Remove a specific dependency relationship.

#### Path Parameters

- `taskId` (UUID, required): Child task ID
- `parentId` (UUID, required): Parent task ID

#### Response

**Status**: `200 OK`

```json
{
  "message": "Dependency deleted successfully",
  "timestamp": "2025-11-23T10:30:00.000Z"
}
```

#### Error Responses

- `404 Not Found`: Dependency not found or task access denied

---

### GET /api/tasks/:taskId/children

Get all child tasks that depend on a task.

#### Path Parameters

- `taskId` (UUID, required): Task ID

#### Response

**Status**: `200 OK`

```json
{
  "tasks": [
    {
      "id": "660e8400-e29b-41d4-a716-446655440002",
      "title": "Child Task",
      "description": "Task description",
      "project_id": "550e8400-e29b-41d4-a716-446655440000",
      "assignee_id": null,
      "priority": 2,
      "status": "todo",
      "deadline": null,
      "parent_count": 1,
      "has_unfinished_dependencies": true,
      "created_at": "2025-11-23T10:30:00.000Z",
      "updated_at": "2025-11-23T10:30:00.000Z"
    }
  ],
  "total": 1,
  "page": 1,
  "limit": 1
}
```

#### Error Responses

- `404 Not Found`: Task not found or access denied

---

### GET /api/tasks/:taskId/ancestors

Get all ancestor tasks recursively (up to 16 levels deep).

#### Path Parameters

- `taskId` (UUID, required): Task ID

#### Response

**Status**: `200 OK`

```json
{
  "tasks": [
    {
      "id": "660e8400-e29b-41d4-a716-446655440001",
      "title": "Ancestor Task",
      "description": "Task description",
      "project_id": "550e8400-e29b-41d4-a716-446655440000",
      "assignee_id": null,
      "priority": 3,
      "status": "done",
      "deadline": null,
      "parent_count": 0,
      "has_unfinished_dependencies": false,
      "created_at": "2025-11-23T10:30:00.000Z",
      "updated_at": "2025-11-23T10:30:00.000Z"
    }
  ],
  "total": 1,
  "page": 1,
  "limit": 1
}
```

#### Error Responses

- `404 Not Found`: Task not found or access denied

#### Notes

- Results are ordered by depth (closest ancestors first)
- Maximum depth is limited to 16 levels as per MVP requirements
- Empty array is returned if task has no ancestors (not an error)

---

## Dependency System Rules

### Business Rules

1. **Same Project Requirement**: Both tasks must belong to the same project
2. **No Circular Dependencies**: Creating a dependency that would create a cycle is prevented
3. **Maximum Depth**: Dependency chains cannot exceed 16 levels
4. **No Self-References**: A task cannot depend on itself (enforced at database level)
5. **No Duplicates**: The same dependency relationship cannot be created twice

### Authorization

- Users can only create, view, or delete dependencies for tasks in their own projects
- All dependency operations require authentication

### Computed Columns

The following columns are automatically maintained by the API:

- `parent_count`: Number of direct parent dependencies
- `has_unfinished_dependencies`: Whether task has any unfinished parent dependencies

These columns are updated automatically when dependencies are created or deleted.

Example: `GET /api/projects/123/tasks?status=done&priority=4`

---

## Focus Mode API

### GET /api/tasks/:taskId/actionable

Check if a single task is actionable (has no unfinished dependencies).

#### Path Parameters

- `taskId` (UUID, required): Task ID

#### Response

**Status**: `200 OK`

```json
{
  "message": "Task actionable status retrieved successfully",
  "data": {
    "isActionable": true,
    "task": {
      "id": "660e8400-e29b-41d4-a716-446655440001",
      "title": "Task Title",
      "description": "Task description",
      "project_id": "550e8400-e29b-41d4-a716-446655440000",
      "assignee_id": null,
      "priority": 3,
      "status": "todo",
      "deadline": "2025-12-01T00:00:00Z",
      "parent_count": 2,
      "has_unfinished_dependencies": false,
      "created_at": "2025-11-23T10:30:00.000Z",
      "updated_at": "2025-11-23T10:30:00.000Z"
    },
    "parentCount": 2,
    "completedParents": 2
  },
  "timestamp": "2025-11-23T10:30:00.000Z"
}
```

#### Error Responses

- `400 Bad Request`: Invalid task ID format
- `404 Not Found`: Task not found or access denied

---

### GET /api/projects/:projectId/actionable-tasks

Get all actionable tasks for a project (Focus Mode). Returns tasks that can be worked on right now because all their dependencies are completed.

#### Path Parameters

- `projectId` (UUID, required): Project ID

#### Query Parameters

- `page` (number, optional): Page number (default: 1, minimum: 1)
- `limit` (number, optional): Items per page (default: 20, minimum: 1, maximum: 100)

#### Response

**Status**: `200 OK`

```json
{
  "message": "Actionable tasks retrieved successfully",
  "data": {
    "tasks": [
      {
        "id": "660e8400-e29b-41d4-a716-446655440001",
        "title": "Task Title",
        "description": "Task description",
        "project_id": "550e8400-e29b-41d4-a716-446655440000",
        "assignee_id": null,
        "priority": 3,
        "inheritedPriority": 2.8,
        "status": "todo",
        "deadline": "2025-12-01T00:00:00Z",
        "parent_count": 2,
        "has_unfinished_dependencies": false,
        "parentCount": 2,
        "completedParents": 2,
        "created_at": "2025-11-23T10:30:00.000Z",
        "updated_at": "2025-11-23T10:30:00.000Z"
      }
    ],
    "total": 15,
    "page": 1,
    "limit": 20,
    "hasMore": false
  },
  "timestamp": "2025-11-23T10:30:00.000Z"
}
```

#### Error Responses

- `400 Bad Request`: Invalid project ID format or invalid pagination parameters
- `404 Not Found`: Project not found or access denied

#### Notes

- Tasks are ordered by inherited priority (descending), then by base priority, then by creation date
- Inherited priority is calculated using the formula: `median(ancestor_priorities) × constant × parent_count`
- Only tasks with status != 'done' and status != 'cancelled' are returned
- Only tasks with `has_unfinished_dependencies = FALSE` are returned
- Empty array is returned if project has no actionable tasks (not an error)

---

## Focus Mode Algorithm

### Actionable Task Definition

A task is actionable if:

1. Task status is not 'done' (completed tasks are not actionable)
2. Task status is not 'cancelled' (cancelled tasks are not actionable)
3. Task has no parent dependencies (parent_count = 0), OR
4. All parent dependencies are completed (has_unfinished_dependencies = FALSE)

### Priority Inheritance

Focus Mode calculates inherited priority for actionable tasks using the formula:

```
inheritedPriority = median(ancestor_priorities) × constant × parent_count
```

Where:
- `ancestor_priorities`: All ancestor task priorities (up to 16 levels deep)
- `constant`: 1.0 (default weighting factor)
- `parent_count`: Number of direct parent dependencies

**Special Cases**:
- If task has no ancestors: uses task's own priority instead of median
- Inherited priority is clamped to range 1.0 - 4.0
- Inherited priority is rounded to 1 decimal place

**Example**:
- Task has priority 2
- Ancestors have priorities [3, 4, 3] → median = 3
- parent_count = 2
- inheritedPriority = 3 × 1.0 × 2 = 6.0 → clamped to 4.0

---

## Task Status Change Cascade Behavior

### Automatic Dependency Updates

When a task status is updated via `PUT /api/tasks/:id/status`, the system automatically updates dependency status for all affected child tasks. This ensures Focus Mode always reflects the current actionable state.

#### Status Change Triggers

The following status changes trigger automatic dependency recalculation:

- **Status changes to 'done'**: All child tasks have their `has_unfinished_dependencies` flag recalculated (may become actionable)
- **Status changes to 'cancelled'**: All child tasks have their `has_unfinished_dependencies` flag recalculated (may become actionable)
- **Status changes from 'done'**: All child tasks have their `has_unfinished_dependencies` flag recalculated (may become non-actionable)
- **Status changes from 'cancelled'**: All child tasks have their `has_unfinished_dependencies` flag recalculated (may become non-actionable)

#### Cascade Update Process

1. Task status is updated in database
2. System identifies all child tasks (direct and indirect, up to 16 levels deep)
3. Batch update recalculates `has_unfinished_dependencies` for all affected tasks
4. Events are emitted for status changes (foundation for WebSocket notifications)
5. Transaction ensures atomicity (all updates succeed or fail together)

#### Performance

- Updates are performed in a single database transaction
- Batch UPDATE query processes all affected tasks efficiently
- Early return if task has no children
- Optimized for projects with 100+ tasks

#### Example

When task A (status: 'todo') is marked as 'done', and task B depends on task A:

1. Task A status changes to 'done'
2. System checks if task B has any other unfinished dependencies
3. If task B has no other unfinished dependencies, `has_unfinished_dependencies` is set to `false`
4. Task B becomes actionable and appears in Focus Mode
5. Events are emitted for both tasks

#### Error Handling

- If dependency recalculation fails, the entire transaction is rolled back
- Task status update is reverted if cascade update fails
- Error messages are returned to the client

#### Notes

- Status changes are transactional: all related updates succeed or fail together
- Updates cascade through the entire dependency tree (up to 16 levels)
- Focus Mode queries reflect changes immediately after status update
- Event system foundation is prepared for future WebSocket real-time notifications

---

**Last Updated**: November 23, 2025
**API Version**: 1.0.0
**Base Path**: `/api`
