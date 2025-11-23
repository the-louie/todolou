# ToDoLo - Dependency-Driven Task Management

ToDoLo is a smarter TODO app that revolutionizes productivity by showing users only actionable tasks (those with no unfinished dependencies). Unlike traditional TODO apps that overwhelm users with endless lists, ToDoLo focuses on what can actually be accomplished right now, making it particularly valuable for neurodivergent users and complex project management.

## 🚀 Key Features

- **Focus Mode**: Only shows tasks that can actually be worked on (no unfinished dependencies)
- **Dependency Management**: Hierarchical task relationships with visual tree views
- **Team Collaboration**: Multi-user support with project and organization management
- **Priority Inheritance**: Tasks inherit priority from their parent dependencies
- **Modern UI**: Clean, professional interface inspired by Trello
- **Self-Hosted**: Full data control with Docker deployment

## 🛠 Tech Stack

### Backend

- **Node.js** with **Express.js** framework
- **TypeScript** for type safety
- **PostgreSQL** database
- **JWT** authentication
- **REST API** with WebSocket support

### Frontend

- **React 18** with modern hooks
- **TypeScript** for type safety
- **React Router** for navigation
- **Vite** for fast development builds

### Infrastructure

- **Docker** & **Docker Compose** for containerization
- **ESLint** & **Prettier** for code quality
- **Jest** for testing
- **Husky** for pre-commit hooks

## 📋 Prerequisites

- Node.js 18+ and npm
- Git
- Docker and Docker Compose (for full development environment)

## 🚀 Quick Start

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd todolou
   ```

2. **Install dependencies**

   ```bash
   # Backend dependencies
   cd backend
   npm install

   # Frontend dependencies
   cd ../frontend
   npm install

   # Return to root
   cd ..
   ```

3. **Set up environment variables**

   ```bash
   # Copy environment templates
   cp backend/.env.example backend/.env
   cp frontend/.env.example frontend/.env

   # Edit the .env files with your configuration
   ```

4. **Start development servers**

   ```bash
   # Backend (Terminal 1)
   cd backend
   npm run dev

   # Frontend (Terminal 2)
   cd frontend
   npm run dev
   ```

5. **Open your browser**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:3001
   - Health check: http://localhost:3001/health

## 🐳 Docker Development Environment

ToDoLo provides a complete containerized development environment using Docker and Docker Compose. This setup includes the database, backend API, and frontend application with hot reloading enabled.

### Prerequisites

- Docker Engine 20.10+ installed
- Docker Compose 2.0+ installed
- At least 2GB free RAM for all services

### Quick Start

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd todolou
   ```

2. **Copy environment files**
   ```bash
   cp .env.example .env
   cp backend/.env.example backend/.env
   cp frontend/.env.example frontend/.env
   ```

3. **Start all services**
   ```bash
   docker-compose up -d
   ```

4. **View application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:3001
   - Database: localhost:5432
   - Health checks: http://localhost:3001/health

### Environment Configuration

#### Root .env file
Contains Docker Compose environment variables:
```bash
# Database settings
POSTGRES_DB=todolou_dev
POSTGRES_USER=todolou
POSTGRES_PASSWORD=password

# Backend settings
JWT_SECRET=development-jwt-secret-key-that-is-at-least-32-characters-long

# Frontend settings
VITE_API_URL=backend
```

#### Backend .env file
Contains backend-specific configuration:
```bash
DATABASE_URL=postgresql://todolou:password@db:5432/todolou_dev
JWT_SECRET=development-jwt-secret-key-that-is-at-least-32-characters-long
PORT=3001
NODE_ENV=development
```

#### Frontend .env file
Contains frontend-specific configuration:
```bash
VITE_API_URL=http://backend:3001
```

### Development Workflow

#### Starting Services
```bash
# Start all services in background
docker-compose up -d

# Start with logs visible
docker-compose up

# Start specific service
docker-compose up backend
```

#### Viewing Logs
```bash
# View all service logs
docker-compose logs -f

# View specific service logs
docker-compose logs -f backend

# View last 100 lines
docker-compose logs --tail=100 backend
```

#### Hot Reloading
- **Backend**: Uses nodemon with tsx for automatic restart on file changes
- **Frontend**: Uses Vite's built-in hot module replacement (HMR)
- **Database**: Data persists across container restarts via named volume

#### Database Management
```bash
# Access database directly
docker-compose exec db psql -U todolou -d todolou_dev

# Run migrations (if needed)
docker-compose exec backend npm run migrate:up

# Reset database
docker-compose down -v
docker-compose up -d
```

#### Development Commands
```bash
# Run tests in containers
docker-compose exec backend npm test
docker-compose exec frontend npm run test:run

# Install new dependencies
docker-compose exec backend npm install <package>
docker-compose exec frontend npm install <package>

# Run linting
docker-compose exec backend npm run lint
docker-compose exec frontend npm run lint
```

### Service Architecture

#### Database Service (db)
- **Image**: PostgreSQL 15
- **Port**: 5432
- **Volume**: `postgres_data` for data persistence
- **Health Check**: Database connectivity test

#### Backend Service (backend)
- **Build**: `./backend/Dockerfile.dev`
- **Port**: 3001
- **Dependencies**: Database service
- **Features**: Hot reloading, health checks, TypeScript compilation

#### Frontend Service (frontend)
- **Build**: `./frontend/Dockerfile.dev`
- **Port**: 3000
- **Dependencies**: Backend service
- **Features**: Hot module replacement, API proxying

### Troubleshooting

#### Common Issues

**Port Conflicts**
```bash
# Check what's using ports
netstat -tulpn | grep :3000
netstat -tulpn | grep :3001
netstat -tulpn | grep :5432

# Change ports in docker-compose.yml if needed
```

**Hot Reloading Not Working**
```bash
# Check file permissions
docker-compose exec backend ls -la src/

# Restart services
docker-compose restart backend frontend
```

**Database Connection Issues**
```bash
# Check database health
docker-compose ps db

# View database logs
docker-compose logs db

# Reset database
docker-compose down -v
docker-compose up -d db
```

**Out of Memory**
```bash
# Increase Docker memory allocation
# Docker Desktop: Settings > Resources > Memory

# Or limit container memory
docker-compose.yml:
  services:
    backend:
      deploy:
        resources:
          limits:
            memory: 1G
```

#### File Watching Issues (Windows/WSL)
If hot reloading doesn't work on Windows/WSL:
```bash
# Enable polling mode for nodemon
docker-compose.yml:
  backend:
    environment:
      - CHOKIDAR_USEPOLLING=true
```

#### Network Issues
```bash
# Check service connectivity
docker-compose exec frontend curl http://backend:3001/health
docker-compose exec backend curl http://db:5432
```

### Production Deployment

The Docker setup is designed for Kubernetes compatibility:

#### Production Images
- **Backend**: Multi-stage build (build → production runtime)
- **Frontend**: Multi-stage build (build → nginx serving)

#### Building Production Images
```bash
# Build for production
docker build -f backend/Dockerfile -t todolou-backend:latest ./backend
docker build -f frontend/Dockerfile -t todolou-frontend:latest ./frontend

# Tag for registry
docker tag todolou-backend:latest registry.example.com/todolou-backend:latest
docker tag todolou-frontend:latest registry.example.com/todolou-frontend:latest
```

#### Security Considerations
- Non-root user execution in containers
- Minimal base images (Alpine Linux)
- No sensitive data in image layers
- Proper secret management for production

### Cleanup

```bash
# Stop all services
docker-compose down

# Stop and remove volumes (⚠️ deletes database data)
docker-compose down -v

# Remove images
docker-compose down --rmi all

# Complete cleanup
docker system prune -a --volumes
```

### Performance Tips

- Use Docker Desktop with adequate RAM allocation
- Keep containers running during development sessions
- Use volume mounts for source code (not copies)
- Monitor resource usage with `docker stats`
- Use `.dockerignore` files to reduce build context size

## 📁 Project Structure

```
todolou/
├── backend/                    # Node.js/Express API server
│   ├── src/
│   │   ├── config/            # Configuration files
│   │   ├── controllers/       # Route controllers
│   │   ├── middleware/        # Express middleware
│   │   ├── routes/            # API routes
│   │   ├── services/          # Business logic
│   │   ├── types/             # TypeScript definitions
│   │   ├── utils/             # Utility functions
│   │   └── app.ts             # Express app setup
│   └── server.ts              # Server entry point
├── frontend/                  # React application
│   ├── public/                # Static assets
│   ├── src/
│   │   ├── components/        # React components
│   │   ├── contexts/          # React contexts
│   │   ├── hooks/             # Custom hooks
│   │   ├── pages/             # Page components
│   │   ├── services/          # API services
│   │   ├── types/             # TypeScript types
│   │   └── utils/             # Utilities
│   └── App.tsx                # Main App component
├── docker/                    # Docker configuration
├── docs/                      # Documentation
└── docker-compose.yml         # Docker services
```

## 🔧 Development Workflow

### Code Quality

```bash
# Run linting
npm run lint

# Format code
npm run format

# Run tests
npm run test

# Build for production
npm run build
```

### Pre-commit Hooks

The project uses Husky for pre-commit hooks to ensure code quality:

- ESLint checks
- Prettier formatting
- TypeScript compilation verification

### Branching Strategy

- `main` - Production-ready code
- `develop` - Development integration branch
- `feature/*` - Feature branches
- `sprint/*` - Sprint branches

## 📚 Documentation

- **[Architecture Overview](docs/architecture/00_main_architecture.md)** - System design and requirements
- **[API Documentation](docs/api/)** - REST API specifications
- **[Development Guide](docs/development/)** - Setup and contribution guidelines

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines

- Follow TypeScript best practices
- Write tests for new features
- Update documentation for API changes
- Ensure code passes linting and formatting
- Use conventional commit messages

## 📄 License

This project is proprietary. See LICENSE file for details.

## 👥 Team

ToDoLo is designed for individual power users who introduce productivity tools to their workplace teams. The application supports seamless team adoption and collaboration.

## 🙏 Acknowledgments

Inspired by successful task management applications like Trello, Todoist, and modern productivity tools. Built with modern web technologies for reliability and performance.

---

_Built with ❤️ for productivity enthusiasts_
