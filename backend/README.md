# ToDoLo Backend API

The backend API server for ToDoLo - a dependency-driven task management application.

## Features

- **REST API** with TypeScript support
- **JWT Authentication** with secure password hashing
- **PostgreSQL Database** with connection pooling
- **Dependency Management** for hierarchical task relationships
- **Health Monitoring** with comprehensive status endpoints
- **Error Handling** with structured responses
- **CORS Support** for cross-origin requests

## Tech Stack

- **Runtime**: Node.js 18+
- **Framework**: Express.js with TypeScript
- **Database**: PostgreSQL with pg driver
- **Authentication**: JWT with bcrypt password hashing
- **Validation**: Class-validator and class-transformer
- **Development**: ESLint, Prettier, Jest, ts-node

## Prerequisites

- Node.js 18 or higher
- npm 8 or higher
- PostgreSQL 15 or higher (for development)

## Installation

1. **Clone and navigate to backend directory**

   ```bash
   cd todolou/backend
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Set up environment variables**

   ```bash
   cp .env.example .env
   # Edit .env with your actual values
   ```

4. **Set up database**
   - Ensure PostgreSQL is running
   - Create a database for the application
   - Update DATABASE_URL in .env

## Environment Variables

| Variable         | Description                  | Default                 | Required |
| ---------------- | ---------------------------- | ----------------------- | -------- |
| `NODE_ENV`       | Environment mode             | `development`           | No       |
| `PORT`           | Server port                  | `3001`                  | No       |
| `DATABASE_URL`   | PostgreSQL connection string | -                       | Yes      |
| `JWT_SECRET`     | JWT signing secret           | -                       | Yes      |
| `JWT_EXPIRES_IN` | JWT expiration time          | `24h`                   | No       |
| `CORS_ORIGIN`    | Allowed CORS origin          | `http://localhost:3000` | No       |

## Development

### Start Development Server

```bash
npm run dev
```

The server will start on http://localhost:3001 with hot reloading enabled.

### Available Scripts

- `npm run dev` - Start development server with ts-node
- `npm run build` - Compile TypeScript to JavaScript
- `npm start` - Start production server
- `npm test` - Run Jest tests
- `npm run test:watch` - Run tests in watch mode
- `npm run test:coverage` - Run tests with coverage report
- `npm run lint` - Run ESLint
- `npm run lint:fix` - Run ESLint with auto-fix
- `npm run format` - Format code with Prettier
- `npm run type-check` - Run TypeScript type checking

### Project Structure

```
backend/
├── src/
│   ├── config/           # Configuration files
│   ├── controllers/      # Route controllers
│   ├── middleware/       # Express middleware
│   ├── routes/           # API routes
│   ├── services/         # Business logic
│   ├── types/            # TypeScript definitions
│   ├── utils/            # Utility functions
│   ├── app.ts            # Express app setup
│   └── server.ts         # Server entry point
├── tests/                # Test files
├── .env.example          # Environment template
├── package.json          # Dependencies and scripts
├── tsconfig.json         # TypeScript configuration
└── jest.config.js        # Jest configuration
```

## API Documentation

### Health Check

**GET /health**
Returns server health status.

Response:

```json
{
  "status": "healthy",
  "timestamp": "2025-01-22T10:30:00.000Z",
  "service": "todolou-backend",
  "version": "1.0.0",
  "environment": "development"
}
```

### Authentication Endpoints

**POST /auth/register**
Register a new user.

**POST /auth/login**
Authenticate user and return JWT token.

**GET /auth/me**
Get current authenticated user info.

### Project Endpoints

**GET /api/projects**
List user's projects.

**POST /api/projects**
Create a new project.

**GET /api/projects/:id**
Get project details.

**PUT /api/projects/:id**
Update project information.

**DELETE /api/projects/:id**
Delete/archive a project.

### Task Endpoints

**GET /api/projects/:projectId/tasks**
List tasks in a project.

**POST /api/projects/:projectId/tasks**
Create a new task.

**GET /api/tasks/:id**
Get task details.

**PUT /api/tasks/:id**
Update task information.

**DELETE /api/tasks/:id**
Delete a task.

### Dependency Endpoints

**GET /api/tasks/:taskId/dependencies**
Get task dependency relationships.

**POST /api/tasks/:taskId/dependencies**
Add a parent dependency to a task.

**DELETE /api/tasks/:taskId/dependencies/:parentId**
Remove a dependency relationship.

## Testing

### Run Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

### Test Structure

- **Unit Tests**: Test individual functions and utilities
- **Integration Tests**: Test API endpoints and database operations
- **Test Setup**: Uses Jest with ts-jest for TypeScript support

## Database

### Migrations

The application uses database migrations to manage schema changes. Migrations are run automatically on server startup in development.

### Connection

Database connections are managed through a connection pool for optimal performance and resource usage.

## Error Handling

The API provides consistent error responses:

```json
{
  "error": "VALIDATION_ERROR",
  "message": "Invalid input data",
  "details": {
    "field": "email",
    "reason": "must be a valid email address"
  },
  "timestamp": "2025-01-22T10:30:00.000Z"
}
```

## Security

- Passwords are hashed using bcrypt
- JWT tokens with configurable expiration
- CORS protection with configurable origins
- Input validation and sanitization
- SQL injection prevention through parameterized queries

## Deployment

### Production Build

```bash
npm run build
npm start
```

### Docker

The backend is designed to run in Docker containers with proper multi-stage builds for optimized production images.

## Contributing

1. Follow the existing code style and conventions
2. Write tests for new features
3. Update documentation for API changes
4. Ensure all tests pass before submitting PRs

## License

This project is proprietary. See root LICENSE file for details.
