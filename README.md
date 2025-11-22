# ToDoLo

**A smarter TODO app** - ToDoLo is a dependency-driven task management application that revolutionizes productivity by showing users only actionable tasks (those with no unfinished dependencies).

## Vision

Unlike traditional TODO apps that overwhelm users with endless lists, ToDoLo focuses on what can actually be accomplished right now. It's particularly valuable for neurodivergent users and complex project management, where understanding dependencies is crucial for productivity.

## Key Features

- **Focus Mode**: Only shows tasks that can actually be worked on (no unfinished dependencies)
- **Dependency Management**: Hierarchical task relationships with drag-and-drop editing
- **Multiple Views**: Tree view, Kanban board, and priority-focused displays
- **Team Collaboration**: Multi-user projects with organization support
- **Self-Hosted**: Full data control for organizations concerned about privacy

## Technology Stack

- **Backend**: Node.js, Express, TypeScript
- **Frontend**: React, TypeScript, Vite
- **Database**: PostgreSQL
- **Deployment**: Docker, Docker Compose
- **Real-time**: WebSocket connections
- **Authentication**: JWT with future MFA support

## Quick Start

### Prerequisites

- Node.js 18+ installed
- npm or yarn package manager
- Git installed
- Docker and Docker Compose (for full development environment)

### Development Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd todolou
   ```

2. **Install root dependencies** (for tooling)
   ```bash
   npm install
   ```

3. **Set up backend**
   ```bash
   cd backend
   npm install
   cp .env.example .env  # Configure environment variables
   npm run dev
   ```

4. **Set up frontend** (in a new terminal)
   ```bash
   cd frontend
   npm install
   cp .env.example .env  # Configure environment variables
   npm run dev
   ```

5. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:3001
   - Health check: http://localhost:3001/health

### Full Docker Development Environment

For the complete development environment with database:

```bash
# From root directory
docker-compose up -d
```

This will start PostgreSQL database, backend API, and frontend application.

## Development Workflow

### Code Quality

- **Linting**: ESLint with TypeScript and React rules
- **Formatting**: Prettier with consistent styling
- **Testing**: Jest for unit and integration tests
- **Pre-commit hooks**: Automatic linting and formatting

### Scripts

- `npm run lint`: Run ESLint
- `npm run format`: Format code with Prettier
- `npm run test`: Run tests
- `npm run build`: Build for production

### Project Structure

```
todolou/
├── backend/                    # Node.js/Express API server
│   ├── src/
│   │   ├── config/           # Configuration files
│   │   ├── controllers/      # Route controllers
│   │   ├── middleware/       # Express middleware
│   │   ├── routes/           # API routes
│   │   ├── services/         # Business logic
│   │   ├── types/            # TypeScript type definitions
│   │   ├── utils/            # Utility functions
│   │   ├── app.ts            # Express app setup
│   │   └── server.ts         # Server entry point
│   └── tests/                # Backend tests
├── frontend/                  # React application
│   ├── public/               # Static assets
│   ├── src/
│   │   ├── components/       # React components
│   │   ├── contexts/        # React contexts
│   │   ├── hooks/           # Custom React hooks
│   │   ├── pages/           # Page components
│   │   ├── services/        # API service layer
│   │   ├── types/           # TypeScript types
│   │   ├── utils/          # Utility functions
│   │   ├── App.tsx         # Main App component
│   │   └── index.tsx       # Entry point
│   └── tests/              # Frontend tests
├── docker/                   # Docker configuration files
├── docs/                    # Documentation
└── docker-compose.yml        # Docker Compose configuration
```

## Architecture

### Core Concept

ToDoLo's unique selling point is its dependency graph system where tasks form hierarchical relationships. The main "Focus Mode" only displays tasks that have no unfinished dependencies, preventing decision paralysis and ensuring users always know what to work on next.

### Dependency System

- Tasks can have parent-child relationships
- Children depend on parents being completed
- Maximum ancestry depth: 16 levels
- Circular dependency prevention
- Priority inheritance from parent tasks

### Security & Privacy

- Self-hosted for full data control
- End-to-end encryption architecture (deferred to future release)
- JWT-based authentication
- Future MFA support

## Contributing

1. Follow the development workflow above
2. Ensure all tests pass: `npm test`
3. Code follows linting rules: `npm run lint`
4. Format code: `npm run format`
5. Pre-commit hooks will enforce quality standards

## Documentation

- [Architecture Overview](./docs/architecture/00_main_architecture.md)
- [API Documentation](./docs/llm_doc/)
- [Sprint Planning](./docs/llm_doc/)

## License

This project is proprietary software developed by the ToDoLo team.

## Contact

For questions or contributions, please refer to the project documentation or create an issue in the repository.
