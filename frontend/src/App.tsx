/**
 * App Component
 *
 * Main application component with routing, context providers, and layout structure.
 * Handles authentication state, theme management, and project context.
 */

import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { ProjectProvider } from './contexts/ProjectContext';
import AppLayout from './components/layout/AppLayout';
import ProtectedRoute from './components/auth/ProtectedRoute';
import Dashboard from './pages/Dashboard';
import HealthCheck from './pages/HealthCheck';
import Login from './pages/Login';
import Register from './pages/Register';
import Projects from './pages/Projects';
import ProjectDetail from './pages/ProjectDetail';
import TaskDetail from './pages/TaskDetail';
import Profile from './pages/Profile';
import './App.css';

/**
 * Root route component that redirects based on authentication
 */
const RootRedirect = () => {
  const token = localStorage.getItem('todolou_token');
  return token ? <Navigate to="/dashboard" replace /> : <Navigate to="/login" replace />;
};

function App() {
  return (
    <Router>
      <ThemeProvider>
        <AuthProvider>
          <Routes>
            {/* Public Routes */}
            <Route
              path="/login"
              element={
                <AppLayout>
                  <Login />
                </AppLayout>
              }
            />
            <Route
              path="/register"
              element={
                <AppLayout>
                  <Register />
                </AppLayout>
              }
            />
            <Route
              path="/health"
              element={
                <AppLayout>
                  <HealthCheck />
                </AppLayout>
              }
            />

            {/* Protected Routes */}
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <RootRedirect />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <ProjectProvider>
                    <AppLayout>
                      <Dashboard />
                    </AppLayout>
                  </ProjectProvider>
                </ProtectedRoute>
              }
            />
            <Route
              path="/projects"
              element={
                <ProtectedRoute>
                  <ProjectProvider>
                    <AppLayout>
                      <Projects />
                    </AppLayout>
                  </ProjectProvider>
                </ProtectedRoute>
              }
            />
            <Route
              path="/projects/:id"
              element={
                <ProtectedRoute>
                  <ProjectProvider>
                    <AppLayout>
                      <ProjectDetail />
                    </AppLayout>
                  </ProjectProvider>
                </ProtectedRoute>
              }
            />
            <Route
              path="/tasks/:id"
              element={
                <ProtectedRoute>
                  <ProjectProvider>
                    <AppLayout>
                      <TaskDetail />
                    </AppLayout>
                  </ProjectProvider>
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <ProjectProvider>
                    <AppLayout>
                      <Profile />
                    </AppLayout>
                  </ProjectProvider>
                </ProtectedRoute>
              }
            />

            {/* 404 Route */}
            <Route
              path="*"
              element={
                <AppLayout>
                  <div className="page-not-found">
                    <h1>404</h1>
                    <p>Page not found</p>
                  </div>
                </AppLayout>
              }
            />
          </Routes>
        </AuthProvider>
      </ThemeProvider>
    </Router>
  );
}

export default App;
