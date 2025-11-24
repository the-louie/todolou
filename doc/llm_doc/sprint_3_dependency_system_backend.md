# Sprint 3: Dependency System Database & Backend

**Sprint Duration**: 4 days
**Goal**: Implement the core dependency relationship system in the database and backend, enabling ToDoLo's unique Focus Mode functionality.

**Sprint Objective**: Build the data model and business logic for task dependencies, allowing tasks to have parent-child relationships that determine what users can work on.

## Sprint 3 Tickets

### Ticket 1: Design and Implement Dependency Database Schema

**ID**: TD-011
**Priority**: Critical
**Estimated Time**: 6 hours
**Assignee**: Backend Developer

**Description**:
Extend the database schema to support hierarchical task relationships using the adjacency list pattern, enabling ToDoLo's core dependency management system.

**Context for New Team Members**:
ToDoLo's unique value proposition is showing users only actionable tasks (those with no unfinished dependencies). Tasks can have parent-child relationships where children depend on parents being completed first. This requires a robust database design supporting up to 16 levels of ancestry depth.

**Technical Requirements**:

1. Choose and implement dependency storage approach: **Adjacency List**

**Database Schema Changes**:

Add dependency relationship table:

```sql
CREATE TABLE task_dependencies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  child_task_id UUID REFERENCES tasks(id) ON DELETE CASCADE,
  parent_task_id UUID REFERENCES tasks(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(child_task_id, parent_task_id), -- Prevent duplicate relationships
  CHECK (child_task_id != parent_task_id) -- Prevent self-references
);
```

Add indexes for performance:

```sql
CREATE INDEX idx_task_dependencies_child ON task_dependencies(child_task_id);
CREATE INDEX idx_task_dependencies_parent ON task_dependencies(parent_task_id);
CREATE INDEX idx_task_dependencies_both ON task_dependencies(child_task_id, parent_task_id);
```

Add computed columns to tasks table for performance:

```sql
ALTER TABLE tasks ADD COLUMN parent_count INTEGER DEFAULT 0;
ALTER TABLE tasks ADD COLUMN has_unfinished_dependencies BOOLEAN DEFAULT FALSE;
```

2. Create database migration scripts
3. Update existing task queries to include dependency information
4. Add database constraints to prevent invalid relationships

**Design Decision Documentation**:

- **Chosen Approach**: Adjacency List (simple, flexible for ToDoLo's needs)
- **Alternative Considered**: Closure Table (better for deep hierarchies but more complex)
- **Rationale**: Adjacency List provides good balance of simplicity and performance for dependency queries

**Acceptance Criteria**:

- [x] Database migration scripts created and tested
- [x] Task dependencies table created with proper constraints
- [x] Indexes added for query performance
- [x] Existing task data preserved during migration
- [x] Schema documentation updated with dependency relationships
- [x] Database diagram created showing relationship structure

**Dependencies**: Sprint 1 completion (existing database schema)
**Deliverables**: Extended database schema supporting task dependency relationships

---

### Ticket 2: Implement Dependency CRUD API Endpoints

**ID**: TD-012
**Priority**: Critical
**Estimated Time**: 6 hours
**Assignee**: Backend Developer

**Description**:
Create REST API endpoints for managing task dependency relationships, including creation, retrieval, and deletion of parent-child task relationships.

**Context for New Team Members**:
Dependencies are the core of ToDoLo's value proposition. Users need to be able to create relationships between tasks where child tasks depend on parent tasks being completed. This API will power the dependency management features in the frontend.

**Technical Requirements**:

1. **Dependency Management Endpoints**:
   - GET /api/tasks/:taskId/dependencies - Get all dependencies for a task
   - POST /api/tasks/:taskId/dependencies - Add a parent dependency to a task
   - DELETE /api/tasks/:taskId/dependencies/:parentId - Remove a specific dependency
   - GET /api/tasks/:taskId/children - Get all child tasks that depend on this task
   - GET /api/tasks/:taskId/ancestors - Get all ancestor tasks (recursive)

2. **Business Logic Implementation**:
   - Validate that parent and child tasks exist and belong to same project
   - Prevent circular dependencies (A depends on B, B depends on A)
   - Update dependency counters on tasks table
   - Cascade dependency status updates

3. **Response Formats**:

   ```json
   // GET /api/tasks/:taskId/dependencies
   {
     "parents": [
       {
         "id": "uuid",
         "title": "Parent Task",
         "status": "done",
         "priority": 3
       }
     ],
     "children": [
       {
         "id": "uuid",
         "title": "Child Task",
         "status": "todo",
         "priority": 2
       }
     ]
   }
   ```

4. Add comprehensive input validation and error handling

**Circular Dependency Prevention**:

- Implement recursive check when adding dependencies
- Return clear error messages when cycles are detected
- Maximum depth checking (16 levels as per requirements)

**Acceptance Criteria**:

- [ ] All dependency CRUD endpoints implemented and tested
- [ ] Circular dependency prevention working
- [ ] Proper authorization (users can only modify dependencies in their projects)
- [ ] Input validation with appropriate error messages
- [ ] API returns consistent JSON responses
- [ ] Integration tests for complex dependency scenarios
- [ ] API documentation updated

**Dependencies**: TD-011 (Dependency database schema)
**Deliverables**: Complete dependency management API with circular dependency prevention

---

### Ticket 3: Implement Focus Mode Backend Logic

**ID**: TD-013
**Priority**: Critical
**Estimated Time**: 6 hours
**Assignee**: Backend Developer

**Description**:
Build the core business logic for Focus Mode, which determines which tasks are actionable (have no unfinished dependencies) and should be shown to users.

**Context for New Team Members**:
Focus Mode is ToDoLo's core innovation - instead of showing all tasks (which overwhelms users), it only shows tasks that can actually be worked on right now. A task is actionable if all its parent dependencies are completed.

**Technical Requirements**:

1. **Focus Mode Algorithm**:
   - Task is actionable if: `status != 'done' AND (no parent dependencies OR all parent dependencies have status = 'done')`
   - Calculate for single task: `GET /api/tasks/:id/actionable`
   - Calculate for project: `GET /api/projects/:id/actionable-tasks`

2. **Database Query Optimization**:
   - Efficient query to find all actionable tasks in a project
   - Use CTE (Common Table Expression) or optimized joins
   - Include dependency count and completion status

3. **Priority Inheritance Logic** (Foundation):
   - Calculate weighted priority: `median(ancestor_priorities) × constant × parent_count`
   - Prepare data structure for priority calculations
   - Include in actionable task responses

4. **Performance Considerations**:
   - Add database indexes for dependency queries
   - Implement caching strategy for frequently accessed dependency trees
   - Pagination for large project task lists

**Response Format Example**:

```json
GET /api/projects/:id/actionable-tasks
{
  "tasks": [
    {
      "id": "uuid",
      "title": "Task Title",
      "priority": 3,
      "inheritedPriority": 2.8,
      "deadline": "2025-12-01T00:00:00Z",
      "parentCount": 2,
      "completedParents": 2
    }
  ],
  "total": 15,
  "hasMore": false
}
```

**Acceptance Criteria**:

- [ ] Focus Mode algorithm correctly identifies actionable tasks
- [ ] API endpoints return properly filtered task lists
- [ ] Priority inheritance calculations implemented
- [ ] Performance acceptable for projects with 100+ tasks
- [ ] Edge cases handled (no dependencies, all dependencies complete, circular deps blocked)
- [ ] Comprehensive unit tests for Focus Mode logic

**Dependencies**: TD-011, TD-012 (Dependency schema and CRUD API)
**Deliverables**: Functional Focus Mode backend with actionable task filtering and priority inheritance

---

### Ticket 4: Add Dependency Status Change Handling

**ID**: TD-014
**Priority**: High
**Estimated Time**: 4 hours
**Assignee**: Backend Developer

**Description**:
Implement logic to handle status changes and their impact on dependency relationships, including cascade updates and validation.

**Context for New Team Members**:
When task statuses change, it affects the "actionable" status of dependent tasks. For example, completing a parent task may make child tasks newly actionable. This logic ensures the Focus Mode stays accurate.

**Technical Requirements**:

1. **Status Change Hooks**:
   - Intercept task status updates
   - Recalculate dependency status for affected tasks
   - Update `has_unfinished_dependencies` flags

2. **Cascade Logic**:
   - When parent completes: Check if children become actionable
   - When child status changes: May affect parent task calculations (future feature)
   - Update dependency counters efficiently

3. **Database Triggers/Constraints**:
   - Consider database triggers for automatic updates
   - Or implement in application logic with transactions
   - Ensure atomicity of dependency updates

4. **WebSocket Notifications** (Foundation):
   - Structure for real-time updates when dependencies change
   - Prepare event system for frontend notifications

**Business Rules**:

- Completing a task automatically updates dependent task actionable status
- Status changes are transactional (all related updates succeed or fail together)
- Performance: Batch updates for bulk status changes

**Acceptance Criteria**:

- [ ] Task status changes properly update dependency states
- [ ] Focus Mode reflects changes immediately after status updates
- [ ] Database transactions ensure data consistency
- [ ] WebSocket foundation prepared for real-time updates
- [ ] Edge cases tested (bulk updates, complex dependency trees)
- [ ] Performance acceptable for status changes in large projects

**Dependencies**: TD-012, TD-013 (Dependency CRUD and Focus Mode)
**Deliverables**: Automatic dependency status updates with transactional consistency

---

### Ticket 5: Implement Dependency Validation and Error Handling

**ID**: TD-015
**Priority**: Medium
**Estimated Time**: 6 hours
**Assignee**: Backend Developer

**Description**:
Add comprehensive validation, error handling, and data integrity checks for the dependency system to ensure a robust foundation for the frontend implementation.

**Context for New Team Members**:
The dependency system is complex and must be bulletproof. Users should get clear feedback when they try to create invalid relationships, and the system should prevent data corruption. This is especially important since dependencies are core to ToDoLo's value.

**Technical Requirements**:

1. **Input Validation**:
   - Task existence checks before creating dependencies
   - Project ownership validation (can't depend on tasks from other projects)
   - Maximum dependency depth validation (16 levels)
   - Prevent duplicate dependencies

2. **Circular Dependency Detection**:
   - Recursive algorithm to detect cycles
   - Clear error messages when cycles found
   - Performance optimization for deep dependency trees

3. **Error Handling**:
   - Custom error types for dependency operations
   - User-friendly error messages
   - Proper HTTP status codes (400 for validation errors, 409 for conflicts)

4. **Data Integrity Checks**:
   - Database constraints to prevent orphaned dependencies
   - Cleanup logic for deleted tasks
   - Validation of existing data on system startup

5. **Logging and Monitoring**:
   - Structured logging for dependency operations
   - Metrics for dependency creation/deletion rates
   - Error tracking for debugging

**Error Response Examples**:

```json
// Circular dependency
{
  "error": "CIRCULAR_DEPENDENCY",
  "message": "Cannot create dependency: would create a circular relationship",
  "details": {
    "cycle": ["task-1", "task-2", "task-1"]
  }
}

// Task not found
{
  "error": "TASK_NOT_FOUND",
  "message": "Cannot find task with ID: 123e4567-e89b-12d3-a456-426614174000"
}
```

**Acceptance Criteria**:

- [ ] All dependency operations have proper validation
- [ ] Circular dependency detection working with clear error messages
- [ ] Data integrity maintained across operations
- [ ] Comprehensive error handling with user-friendly messages
- [ ] Logging implemented for debugging and monitoring
- [ ] Unit tests cover all error scenarios
- [ ] API documentation includes error responses

**Dependencies**: TD-011, TD-012 (Dependency schema and CRUD API)
**Deliverables**: Robust dependency system with comprehensive validation and error handling

---

## Sprint 3 Summary

**Total Estimated Hours**: 28 hours (across 5 tickets)
**Sprint Goal**: Complete dependency system backend with database schema, API endpoints, Focus Mode logic, and robust validation.

**Sprint Success Criteria**:

- [ ] Dependency relationships can be created and managed via API
- [ ] Focus Mode correctly identifies actionable tasks
- [ ] Circular dependencies are prevented
- [ ] Priority inheritance calculations working
- [ ] All dependency operations properly validated
- [ ] System handles edge cases gracefully
- [ ] API ready for frontend integration

**Risks & Mitigation**:

- Complex dependency logic bugs: Comprehensive unit testing and code review
- Performance issues with deep hierarchies: Start with optimized queries, add caching if needed
- Circular dependency detection complexity: Implement and test incrementally

**Sprint Review**: Demonstrate dependency creation, Focus Mode filtering, and error handling through API testing. Show how completing parent tasks affects child task actionable status.
