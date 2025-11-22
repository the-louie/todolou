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

## 🐳 Docker Development (Alternative)

For a complete development environment with database:

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f
```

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
