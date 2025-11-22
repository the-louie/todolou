# ToDoLo Frontend

The React frontend application for ToDoLo - a dependency-driven task management application.

## Features

- **Focus Mode**: Only shows actionable tasks (no unfinished dependencies)
- **Dependency Tree Visualization**: Interactive tree view of task relationships
- **Drag-and-Drop Dependencies**: Intuitive dependency creation and management
- **Modern UI**: Clean, professional interface inspired by Trello
- **Responsive Design**: Works seamlessly on desktop and mobile
- **Real-time Updates**: Live synchronization with backend changes

## Tech Stack

- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite for fast development and optimized builds
- **Routing**: React Router v6
- **Styling**: CSS Modules with modern CSS features
- **State Management**: React Context API (extensible to Redux if needed)
- **HTTP Client**: Fetch API with custom service layer
- **Development**: ESLint, Prettier, Vitest, TypeScript

## Prerequisites

- Node.js 18 or higher
- npm 8 or higher
- Backend API server running (see backend README)

## Installation

1. **Clone and navigate to frontend directory**

   ```bash
   cd todolou/frontend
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

4. **Start development server**
   ```bash
   npm run dev
   ```

The application will be available at http://localhost:3000

## Environment Variables

| Variable           | Description          | Default                 | Required |
| ------------------ | -------------------- | ----------------------- | -------- |
| `VITE_API_URL`     | Backend API base URL | `http://localhost:3001` | Yes      |
| `VITE_WS_URL`      | WebSocket server URL | `ws://localhost:3001`   | No       |
| `VITE_APP_TITLE`   | Application title    | `ToDoLo`                | No       |
| `VITE_APP_VERSION` | Application version  | `1.0.0`                 | No       |

## Development

### Available Scripts

- `npm run dev` - Start development server with hot reloading
- `npm run build` - Build for production
- `npm run preview` - Preview production build locally
- `npm run test` - Run Vitest tests
- `npm run test:ui` - Run tests with UI
- `npm run test:run` - Run tests once (CI mode)
- `npm run lint` - Run ESLint
- `npm run lint:fix` - Run ESLint with auto-fix
- `npm run format` - Format code with Prettier
- `npm run type-check` - Run TypeScript type checking

### Project Structure

```
frontend/
├── public/               # Static assets
├── src/
│   ├── components/       # React components
│   │   ├── common/      # Shared components (Button, Card, etc.)
│   │   └── layout/      # Layout components (AppLayout, Header, etc.)
│   ├── contexts/        # React contexts for state management
│   ├── hooks/           # Custom React hooks
│   ├── pages/           # Page components (Dashboard, etc.)
│   ├── services/        # API service layer
│   ├── types/           # TypeScript type definitions
│   ├── utils/           # Utility functions
│   ├── App.tsx          # Main App component
│   ├── main.tsx         # Application entry point
│   └── index.css        # Global styles
├── tests/               # Test utilities
├── .env.example         # Environment template
├── package.json         # Dependencies and scripts
├── tsconfig.json        # TypeScript configuration
├── vite.config.ts       # Vite configuration
└── index.html           # HTML template
```

### Development Workflow

1. **Start the backend server first** (see backend README)
2. **Start the frontend development server**
   ```bash
   npm run dev
   ```
3. **Open browser** to http://localhost:3000
4. **Make changes** - hot reloading will update automatically
5. **Run tests** to ensure functionality
6. **Format and lint** code before committing

## Component Architecture

### Core Components

- **AppLayout**: Main application wrapper with navigation
- **Dashboard**: Main project/task view
- **FocusModeView**: Shows only actionable tasks
- **DependencyTree**: Interactive tree visualization
- **TaskCard**: Individual task display component
- **Button/Card**: Reusable UI components

### State Management

The application uses React Context API for global state:

- **AuthContext**: User authentication state
- **ProjectContext**: Current project and tasks
- **DependencyContext**: Dependency relationships (future)

### API Integration

API calls are abstracted through service functions:

```typescript
// services/api.ts
export const apiClient = {
  get: (endpoint: string) => fetch(`${API_URL}${endpoint}`),
  post: (endpoint: string, data: any) =>
    fetch(`${API_URL}${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }),
  // ... other methods
};

// services/tasks.ts
export const taskService = {
  getTasks: (projectId: string) => apiClient.get(`/projects/${projectId}/tasks`),
  createTask: (projectId: string, task: Task) =>
    apiClient.post(`/projects/${projectId}/tasks`, task),
  // ... other task operations
};
```

## Testing

### Test Setup

The application uses Vitest with jsdom for component testing:

```bash
# Run tests
npm run test

# Run tests with UI
npm run test:ui

# Run tests once (for CI)
npm run test:run
```

### Test Structure

- **Component Tests**: Test individual React components
- **Integration Tests**: Test component interactions
- **E2E Tests**: Test complete user workflows (future)

### Writing Tests

```typescript
// Example component test
import { render, screen } from '@testing-library/react';
import { Button } from './Button';

test('renders button with text', () => {
  render(<Button>Click me</Button>);
  expect(screen.getByText('Click me')).toBeInTheDocument();
});
```

## Styling

### CSS Modules

Components use CSS Modules for scoped styling:

```typescript
// Button.tsx
import styles from './Button.module.css';

const Button = ({ children, variant }) => (
  <button className={`${styles.button} ${styles[variant]}`}>
    {children}
  </button>
);
```

```css
/* Button.module.css */
.button {
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.primary {
  background: #0079bf;
  color: white;
}

.secondary {
  background: #f4f5f7;
  color: #172b4d;
}
```

### Design System

The application follows a consistent design system:

- **Colors**: Trello-inspired blue palette (#0079BF, etc.)
- **Typography**: System fonts with consistent sizing
- **Spacing**: 4px grid system
- **Shadows**: Subtle shadows for depth
- **Border Radius**: 4px for modern appearance

## Build and Deployment

### Production Build

```bash
npm run build
```

This creates an optimized build in the `dist/` directory.

### Preview Production Build

```bash
npm run preview
```

### Docker

The frontend is containerized for production deployment:

```dockerfile
# Dockerfile
FROM node:18-alpine as build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
```

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Accessibility

The application follows WCAG 2.1 AA guidelines:

- Semantic HTML elements
- Proper ARIA labels
- Keyboard navigation support
- Sufficient color contrast
- Screen reader compatibility

## Performance

### Optimization Features

- **Vite**: Fast development builds and optimized production bundles
- **Code Splitting**: Automatic route-based code splitting
- **Lazy Loading**: Components loaded on demand
- **Image Optimization**: Future asset optimization
- **Bundle Analysis**: Built-in bundle analyzer

### Performance Targets

- First Contentful Paint: < 1.5s
- Largest Contentful Paint: < 2.5s
- Cumulative Layout Shift: < 0.1
- Bundle Size: < 500KB gzipped

## Contributing

1. Follow the established component patterns
2. Write tests for new components
3. Use TypeScript strictly
4. Follow the design system
5. Ensure responsive design
6. Test accessibility

## Troubleshooting

### Common Issues

**API Connection Failed**

- Ensure backend server is running
- Check VITE_API_URL in .env
- Verify CORS configuration

**Build Errors**

- Clear node_modules: `rm -rf node_modules && npm install`
- Check TypeScript errors: `npm run type-check`
- Verify Vite configuration

**Test Failures**

- Update snapshots: `npm run test -- -u`
- Check test environment setup
- Verify component dependencies

## License

This project is proprietary. See root LICENSE file for details.
