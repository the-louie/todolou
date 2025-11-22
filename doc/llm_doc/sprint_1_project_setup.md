# Sprint 1: Project Setup & Infrastructure Foundation

**Sprint Duration**: 4 days
**Goal**: Establish the basic project structure, database foundation, and development environment for ToDoLo - a dependency-driven task management application.

**Sprint Objective**: Set up the core infrastructure to enable rapid development of task management features in subsequent sprints.

## Sprint 1 Tickets

### Ticket 1: Initialize Project Structure and Development Environment

**ID**: TD-001
**Priority**: Critical
**Estimated Time**: 6 hours
**Assignee**: Backend Developer

**Description**:
ToDoLo is a dependency-driven task management application that shows users only actionable tasks (those with no unfinished dependencies). This ticket establishes the foundational project structure using TypeScript, Node.js backend, and React frontend.

**Context for New Team Members**:

- **Project Vision**: Unlike traditional TODO apps that overwhelm users, ToDoLo focuses on what can actually be accomplished now, making it valuable for neurodivergent users and complex projects
- **Tech Stack**: TypeScript/Node.js backend with Express, React frontend (latest version), PostgreSQL database, Docker deployment
- **Target Users**: Individual power users who introduce the app to workplace teams

**Technical Requirements**:

1. Create project root directory structure:

   ```
   todolou/
   ├── backend/          # Node.js/Express API server
   ├── frontend/         # React application
   ├── docker/          # Docker configuration files
   ├── docs/            # Documentation
   └── docker-compose.yml
   ```

2. Initialize backend with:
   - TypeScript configuration
   - Express server setup
   - Basic middleware (CORS, JSON parsing)
   - Environment configuration
   - Package.json with essential dependencies

3. Initialize frontend with:
   - Create React App (latest version) or Vite
   - TypeScript configuration
   - Basic component structure
   - Routing setup (React Router)
   - Package.json with essential dependencies

4. Set up development tooling:
   - ESLint configuration
   - Prettier configuration
   - Husky for pre-commit hooks
   - Basic testing framework (Jest)

**Acceptance Criteria**:

- [ ] Project structure created and committed to git
- [ ] Backend server starts successfully (`npm run dev` or `yarn dev`)
- [ ] Frontend development server starts successfully
- [ ] Both servers run without errors
- [ ] Basic health check endpoints respond (backend: GET /health, frontend: loads without errors)
- [ ] Code follows TypeScript best practices
- [ ] README.md created with setup instructions

**Dependencies**: None
**Deliverables**: Functional development environment with both backend and frontend servers running

---

### Ticket 2: Design and Implement Database Schema Foundation

**ID**: TD-002
**Priority**: Critical
**Estimated Time**: 6 hours
**Assignee**: Backend Developer

**Description**:
Design the core database schema for ToDoLo's task management and dependency system. The application requires hierarchical task relationships with dependency tracking.

**Context for New Team Members**:
ToDoLo's core innovation is dependency management where tasks have parent-child relationships. The main "Focus Mode" only shows tasks with no unfinished dependencies. This requires a robust database design supporting:

- Users and authentication
- Projects and teams
- Tasks with hierarchical relationships
- Future support for up to 16 levels of ancestry depth

**Technical Requirements**:

1. Set up PostgreSQL database with Docker
2. Create initial migration system (recommended: node-pg-migrate or similar)
3. Design and implement core tables:

**Users Table**:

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

**Projects Table**:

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

**Tasks Table** (Foundation - will be extended in later sprints):

```sql
CREATE TABLE tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(500) NOT NULL,
  description TEXT,
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  assignee_id UUID REFERENCES users(id) ON DELETE SET NULL,
  priority INTEGER DEFAULT 3, -- 1=Low, 2=Medium, 3=High, 4=Urgent
  status VARCHAR(50) DEFAULT 'todo', -- todo, in_progress, done, cancelled
  deadline TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

4. Add basic indexes for performance
5. Create database connection configuration
6. Implement basic database connection testing

**Acceptance Criteria**:

- [ ] PostgreSQL database running in Docker
- [ ] Migration system set up and functional
- [ ] All core tables created and verified
- [ ] Database connection working from backend
- [ ] Basic CRUD operations tested for each table
- [ ] Schema documentation created in docs/database-schema.md

**Dependencies**: TD-001 (Project structure must be complete)
**Deliverables**: Functional database with core schema and connection established

---

### Ticket 3: Implement Basic Authentication System

**ID**: TD-003
**Priority**: High
**Estimated Time**: 6 hours
**Assignee**: Backend Developer

**Description**:
Implement email and password authentication for ToDoLo. This provides the foundation for user management and security.

**Context for New Team Members**:
ToDoLo targets individual users who introduce the app to workplace teams. Authentication is email/password initially, with plans for MFA later. The system will support team collaboration and project sharing.

**Technical Requirements**:

1. Set up authentication routes and controllers:
   - POST /auth/register - User registration
   - POST /auth/login - User login
   - POST /auth/logout - User logout
   - GET /auth/me - Get current user info

2. Implement password hashing (bcrypt recommended)
3. Create JWT token generation and validation
4. Set up middleware for protected routes
5. Implement email validation for registration

**Security Considerations**:

- Passwords must be hashed before storage
- JWT tokens should have appropriate expiration (24 hours recommended)
- Implement rate limiting for auth endpoints
- Use secure HTTP-only cookies for token storage

**Acceptance Criteria**:

- [ ] User registration endpoint working (email validation, password hashing)
- [ ] User login endpoint working (returns JWT token)
- [ ] Protected routes properly secured with middleware
- [ ] GET /auth/me returns current user information
- [ ] Password reset foundation prepared (email sending structure)
- [ ] Basic authentication tests passing
- [ ] API documentation for auth endpoints

**Dependencies**: TD-001, TD-002 (Database schema must be available)
**Deliverables**: Functional authentication system with registration, login, and protected routes

---

### Ticket 4: Create Basic Project and Task CRUD API

**ID**: TD-004
**Priority**: High
**Estimated Time**: 6 hours
**Assignee**: Backend Developer

**Description**:
Implement the foundational API endpoints for project and task management. This establishes the core data operations needed for the application.

**Context for New Team Members**:
Projects in ToDoLo are containers for tasks and can be archived. Tasks are the core entities with future dependency relationships. This API provides the basic CRUD operations that will be extended with dependency logic in later sprints.

**Technical Requirements**:

1. **Project Endpoints**:
   - GET /api/projects - List user's projects
   - POST /api/projects - Create new project
   - GET /api/projects/:id - Get project details
   - PUT /api/projects/:id - Update project
   - DELETE /api/projects/:id - Delete/archive project

2. **Task Endpoints**:
   - GET /api/projects/:projectId/tasks - List project tasks
   - POST /api/projects/:projectId/tasks - Create new task
   - GET /api/tasks/:id - Get task details
   - PUT /api/tasks/:id - Update task
   - DELETE /api/tasks/:id - Delete task

3. Implement proper authorization (users can only access their own projects/tasks)
4. Add input validation and error handling
5. Create response DTOs/serializers for clean API responses

**Data Validation Rules**:

- Project names: Required, 1-255 characters
- Task titles: Required, 1-500 characters
- Priorities: 1-4 (Low to Urgent)
- Statuses: 'todo', 'in_progress', 'done', 'cancelled'

**Acceptance Criteria**:

- [ ] All project CRUD endpoints implemented and tested
- [ ] All task CRUD endpoints implemented and tested
- [ ] Proper authorization checks in place
- [ ] Input validation working with appropriate error messages
- [ ] API returns consistent JSON responses
- [ ] Basic API documentation created
- [ ] Postman collection or similar for testing

**Dependencies**: TD-001, TD-002, TD-003 (Database and auth must be working)
**Deliverables**: Complete CRUD API for projects and tasks with proper authorization

---

### Ticket 5: Set Up Docker Development Environment

**ID**: TD-005
**Priority**: Medium
**Estimated Time**: 4 hours
**Assignee**: DevOps/Developer

**Description**:
Configure Docker environment for local development, establishing the foundation for containerized deployment.

**Context for New Team Members**:
ToDoLo will be deployed using Docker containers. This setup ensures consistent development environments and prepares for production deployment. The final setup will include frontend, backend, and database containers.

**Technical Requirements**:

1. Create docker-compose.yml for development:

   ```yaml
   version: '3.8'
   services:
     db:
       image: postgres:15
       environment:
         POSTGRES_DB: todolou_dev
         POSTGRES_USER: todolou
         POSTGRES_PASSWORD: password
       ports:
         - '5432:5432'
       volumes:
         - postgres_data:/var/lib/postgresql/data

     backend:
       build: ./backend
       ports:
         - '3001:3001'
       environment:
         - NODE_ENV=development
         - DATABASE_URL=postgresql://todolou:password@db:5432/todolou_dev
       depends_on:
         - db
       volumes:
         - ./backend:/app
         - /app/node_modules

     frontend:
       build: ./frontend
       ports:
         - '3000:3000'
       volumes:
         - ./frontend:/app
         - /app/node_modules
   ```

2. Create Dockerfile for backend (Node.js)
3. Create Dockerfile for frontend (Node.js/React)
4. Set up environment variables and .env.example file
5. Configure volume mounting for hot reloading during development

**Acceptance Criteria**:

- [ ] docker-compose up starts all services successfully
- [ ] Backend accessible at localhost:3001
- [ ] Frontend accessible at localhost:3000
- [ ] Database accessible at localhost:5432
- [ ] Hot reloading works for both frontend and backend
- [ ] .env.example file created with all required variables
- [ ] Development setup documentation in README.md

**Dependencies**: TD-001 (Basic project structure)
**Deliverables**: Functional Docker development environment

---

## Sprint 1 Summary

**Total Estimated Hours**: 28 hours (across 5 tickets)
**Sprint Goal**: Complete project foundation with working development environment, database, authentication, and basic CRUD APIs.

**Sprint Success Criteria**:

- [ ] All tickets completed and tested
- [ ] Development environment fully functional
- [ ] Team can start working on basic task management features
- [ ] API documentation available for frontend integration
- [ ] Code committed and ready for Sprint 2

**Risks & Mitigation**:

- Docker complexity: Pair program with experienced team member
- Database schema changes: Review with team before implementation
- Authentication security: Follow OWASP guidelines and review with security-focused team member

**Sprint Review**: Demonstrate working authentication, project/task CRUD, and Docker environment to stakeholders.
