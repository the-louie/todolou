# Sprint 4: Focus Mode & Frontend Dependencies

**Sprint Duration**: 4 days
**Goal**: Implement the Focus Mode user interface and dependency management features, bringing ToDoLo's core innovation to life in the frontend.

**Sprint Objective**: Create the Focus Mode experience where users see only actionable tasks, along with the ability to manage task dependencies through an intuitive interface.

## Sprint 4 Tickets

### Ticket 1: Implement Focus Mode Task Display

**ID**: TD-016
**Priority**: Critical
**Estimated Time**: 6 hours
**Assignee**: Frontend Developer

**Description**:
Build the Focus Mode interface that displays only actionable tasks (those with no unfinished dependencies), implementing ToDoLo's core value proposition.

**Context for New Team Members**:
Focus Mode is ToDoLo's unique selling point - instead of overwhelming users with endless TODO lists, it shows only tasks that can actually be worked on right now. Tasks become visible in Focus Mode when all their parent dependencies are completed.

**Technical Requirements**:

1. **Focus Mode Component**:
   - `FocusModeView` - Main component displaying actionable tasks
   - Fetch actionable tasks from API endpoint
   - Display in card-based layout similar to Trello

2. **Task Display Features**:
   - Show inherited priority alongside base priority
   - Display dependency count (e.g., "2/2 dependencies complete")
   - Visual indicators for priority levels (color coding)
   - Deadline highlighting (overdue, due soon, due later)

3. **Real-time Updates**:
   - Poll for updates or use WebSocket for dependency changes
   - Refresh actionable tasks when dependencies complete
   - Show loading states during updates

4. **Empty States**:
   - "No actionable tasks" message with encouragement
   - "Complete dependencies to unlock more tasks" guidance
   - Quick actions to view all tasks or manage dependencies

**UI Requirements**:

- Clean, focused layout without clutter
- Clear visual hierarchy showing what's actionable
- Progress indicators for dependency completion
- Inspirations: Trello cards with dependency status overlays

**Acceptance Criteria**:

- [ ] Focus Mode displays only actionable tasks
- [ ] Priority inheritance shown alongside base priority
- [ ] Dependency completion status visible on each task
- [ ] Real-time updates when task statuses change
- [ ] Empty state guidance when no tasks are actionable
- [ ] Loading states during API calls
- [ ] Mobile-responsive design maintained

**Dependencies**: Sprint 3 completion (Focus Mode backend API)
**Deliverables**: Functional Focus Mode interface showing actionable tasks with dependency status

---

### Ticket 2: Create Dependency Tree Visualization

**ID**: TD-017
**Priority**: Critical
**Estimated Time**: 6 hours
**Assignee**: Frontend Developer

**Description**:
Build a tree view component to visualize task dependency relationships, allowing users to understand and navigate the dependency hierarchy.

**Context for New Team Members**:
ToDoLo uses hierarchical task relationships where tasks can have multiple parents and children. The tree view helps users understand these relationships and navigate between related tasks. This is essential for managing dependencies effectively.

**Technical Requirements**:

1. **Tree View Component**:
   - `DependencyTree` - Main tree visualization component
   - Recursive rendering of parent-child relationships
   - Expandable/collapsible nodes
   - Visual connection lines between related tasks

2. **Tree Navigation Features**:
   - Click task nodes to view details
   - Expand/collapse subtrees
   - Highlight current task and its dependencies
   - Breadcrumb navigation within the tree

3. **Data Fetching**:
   - Load dependency tree data from API
   - Lazy loading for large trees
   - Cache tree data to avoid repeated API calls

4. **Visual Design**:
   - Clear hierarchical layout (indented or connected nodes)
   - Status indicators on each task (completed, actionable, blocked)
   - Priority color coding
   - Smooth animations for expand/collapse

**Technical Implementation**:

- Use a tree library (react-d3-tree) or custom recursive components
- Handle trees up to 16 levels deep as per requirements
- Optimize rendering for performance with large trees

**Acceptance Criteria**:

- [ ] Tree view displays hierarchical task relationships
- [ ] Expandable/collapsible nodes working
- [ ] Task status and priority visually represented
- [ ] Navigation between related tasks functional
- [ ] Performance acceptable for trees with 50+ tasks
- [ ] Mobile-responsive tree viewing
- [ ] Loading states for tree data fetching

**Dependencies**: Sprint 3 completion (Dependency backend APIs)
**Deliverables**: Interactive dependency tree visualization for understanding task relationships

---

### Ticket 3: Implement Drag-and-Drop Dependency Management

**ID**: TD-018
**Priority**: High
**Estimated Time**: 6 hours
**Assignee**: Frontend Developer

**Description**:
Add drag-and-drop functionality to the tree view, allowing users to create and modify dependency relationships by dragging tasks to create parent-child connections.

**Context for New Team Members**:
Managing dependencies should be intuitive and visual. Users should be able to drag tasks onto other tasks to create dependency relationships, making the complex dependency management feel natural and easy.

**Technical Requirements**:

1. **Drag and Drop Implementation**:
   - Use react-beautiful-dnd or react-dnd library
   - Drag tasks from list/tree view
   - Drop onto other tasks to create dependencies
   - Visual feedback during drag operations

2. **Dependency Creation Logic**:
   - Validate drops (prevent circular dependencies, same project, etc.)
   - Show preview of relationship before confirming
   - API integration to create dependency relationships
   - Error handling for invalid operations

3. **Visual Feedback**:
   - Highlight valid drop targets during drag
   - Show relationship preview (arrows, lines)
   - Success/error animations after drop
   - Undo capability for accidental drops

4. **Safety Features**:
   - Confirmation dialogs for dependency creation
   - Clear error messages for invalid operations
   - Prevent drops that would create cycles
   - Visual indicators for drag restrictions

**User Experience Flow**:

1. User drags Task B onto Task A
2. System shows preview: "Make Task B depend on Task A?"
3. User confirms or cancels
4. API creates dependency relationship
5. UI updates to show new relationship

**Acceptance Criteria**:

- [ ] Drag-and-drop dependency creation working
- [ ] Visual feedback during drag operations
- [ ] Circular dependency prevention in UI
- [ ] Confirmation dialogs for dependency creation
- [ ] Error handling for invalid operations
- [ ] Success feedback after creating dependencies
- [ ] Undo/rollback for accidental operations

**Dependencies**: TD-017 (Tree view component)
**Deliverables**: Intuitive drag-and-drop dependency management system

---

### Ticket 4: Build Dependency Management Modal

**ID**: TD-019
**Priority**: High
**Estimated Time**: 6 hours
**Assignee**: Frontend Developer

**Description**:
Create a comprehensive modal interface for detailed dependency management, including viewing all relationships, adding/removing dependencies, and understanding impact.

**Context for New Team Members**:
While drag-and-drop provides quick dependency creation, users need a detailed view to understand complex relationships, add multiple dependencies at once, and see the full impact of changes. This modal serves as the "power user" interface for dependency management.

**Technical Requirements**:

1. **Dependency Modal Components**:
   - `DependencyModal` - Main modal container
   - `DependencyList` - Shows current parents and children
   - `AddDependencyForm` - Search and add new dependencies
   - `DependencyImpact` - Shows what will be affected by changes

2. **Modal Features**:
   - View all parent dependencies with status
   - View all child dependencies with status
   - Search and add new parent dependencies
   - Remove existing dependencies with confirmation
   - Show dependency chain depth and complexity

3. **Advanced Features**:
   - Bulk dependency operations (add multiple at once)
   - Dependency validation and error prevention
   - Impact analysis before making changes
   - Quick actions (complete all parents, etc.)

4. **Integration Points**:
   - Open from task cards or tree view
   - Update Focus Mode when dependencies change
   - Real-time updates within the modal

**UI Layout**:

```
┌─ Dependency Management: [Task Title] ──────────────────────────┐
│                                                               │
│ Current Dependencies:                                         │
│ ├─ Parent: "Setup database" (✓ Complete)                      │
│ └─ Parent: "Design schema" (○ In Progress)                    │
│                                                               │
│ This task blocks:                                             │
│ ├─ Child: "Create API endpoints" (○ Todo)                    │
│ └─ Child: "Add authentication" (○ Todo)                      │
│                                                               │
│ [Add Parent Dependency] [Remove Selected]                     │
│                                                               │
│ Impact: Completing this task will unlock 2 more tasks        │
│                                                               │
└───────────────────────────────────────────────────────────────┘
```

**Acceptance Criteria**:

- [ ] Dependency modal opens from task interactions
- [ ] Current dependencies displayed clearly
- [ ] Add/remove dependency functionality working
- [ ] Impact analysis shown before changes
- [ ] Bulk operations supported
- [ ] Real-time updates within modal
- [ ] Error handling and validation messages
- [ ] Mobile-responsive modal design

**Dependencies**: TD-016, TD-017 (Focus Mode and tree view)
**Deliverables**: Comprehensive dependency management modal for power users

---

### Ticket 5: Add Priority Inheritance Display and Tooltips

**ID**: TD-020
**Priority**: Medium
**Estimated Time**: 4 hours
**Assignee**: Frontend Developer

**Description**:
Implement visual display of priority inheritance calculations, helping users understand how task priorities are affected by their dependency relationships.

**Context for New Team Members**:
ToDoLo calculates weighted priorities based on ancestor priorities. Tasks with high-priority parents or many dependencies get boosted priority scores. Users need to see both the base priority they set and the calculated priority to understand why certain tasks appear higher in their Focus Mode.

**Technical Requirements**:

1. **Priority Display Components**:
   - Show base priority vs calculated priority
   - Color-coded priority indicators
   - Tooltip explanations of priority calculations

2. **Priority Tooltip Content**:

   ```
   Base Priority: High (3)
   Parent Priorities: [High, Medium, Urgent]
   Median: High (3)
   Parent Count: 3
   Inheritance Factor: 1.2
   Final Priority: 3.6 → High
   ```

3. **Visual Indicators**:
   - Priority badges with inheritance arrows
   - Color gradients showing priority boost
   - Icons indicating inheritance sources

4. **Integration Points**:
   - Show in Focus Mode task cards
   - Display in tree view nodes
   - Include in dependency modal

**Formula Reminder**:
`Final Priority = median(ancestor_priorities) × constant(1.2) × parent_count`

**Acceptance Criteria**:

- [ ] Base and inherited priorities displayed clearly
- [ ] Priority calculation tooltips working
- [ ] Visual indicators for priority inheritance
- [ ] Integration across all task displays
- [ ] Tooltips explain the inheritance formula
- [ ] Color coding matches priority levels
- [ ] Responsive design for tooltips

**Dependencies**: TD-016 (Focus Mode implementation)
**Deliverables**: Clear priority inheritance visualization throughout the application

---

## Sprint 4 Summary

**Total Estimated Hours**: 28 hours (across 5 tickets)
**Sprint Goal**: Complete Focus Mode frontend and dependency management UI.

**Sprint Success Criteria**:

- [ ] Focus Mode shows only actionable tasks with dependency status
- [ ] Dependency tree visualization working with navigation
- [ ] Drag-and-drop dependency creation functional
- [ ] Comprehensive dependency management modal complete
- [ ] Priority inheritance clearly displayed and explained
- [ ] All dependency operations intuitive and error-free
- [ ] Mobile-responsive dependency interfaces

**Risks & Mitigation**:

- Complex drag-and-drop implementation: Use established libraries, test thoroughly
- Tree visualization performance: Implement virtualization for large trees
- Priority calculation complexity: Start simple, add complexity incrementally

**Sprint Review**: Demonstrate the complete Focus Mode experience - users can see actionable tasks, understand dependencies through the tree view, create relationships via drag-and-drop, and manage complex dependencies through the modal interface.
