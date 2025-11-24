/**
 * Authentication Hook
 *
 * Provides authentication state management, login/logout functionality,
 * and user session handling.
 */

import { useState, useEffect, useCallback } from 'react';
import {
  authService,
  LoginRequest,
  RegisterRequest,
  UserResponse,
  AuthResponse,
} from '../services/auth.service.ts';

interface AuthState {
  user: UserResponse | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  fieldErrors: Record<string, string>;
  lastErrorTimestamp: number | null;
}

interface UseAuthReturn extends AuthState {
  login: (credentials: LoginRequest) => Promise<boolean>;
  register: (userData: RegisterRequest) => Promise<boolean>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  clearError: () => void;
}

const TOKEN_KEY = 'todolou_token';
const USER_KEY = 'todolou_user';

export const useAuth = (): UseAuthReturn => {
  const [state, setState] = useState<AuthState>({
    user: null,
    token: null,
    isAuthenticated: false,
    isLoading: true,
    error: null,
    fieldErrors: {},
    lastErrorTimestamp: null,
  });

  // Check if token is expired
  const isTokenExpired = useCallback((token: string): boolean => {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const currentTime = Date.now() / 1000;
      return payload.exp <= currentTime;
    } catch (error) {
      return true; // Invalid token format is considered expired
    }
  }, []);

  // Initialize auth state from localStorage
  useEffect(() => {
    const initializeAuth = () => {
      try {
        const token = localStorage.getItem(TOKEN_KEY);
        const userString = localStorage.getItem(USER_KEY);

        if (token && userString) {
          // Check if token is expired
          if (isTokenExpired(token)) {
            // Clear expired token
            localStorage.removeItem(TOKEN_KEY);
            localStorage.removeItem(USER_KEY);
            setState((prev) => ({
              ...prev,
              isLoading: false,
              isAuthenticated: false,
            }));
            return;
          }

          const user = JSON.parse(userString);
          setState({
            user,
            token,
            isAuthenticated: true,
            isLoading: false,
            error: null,
            fieldErrors: {},
            lastErrorTimestamp: null,
          });
        } else {
          setState((prev) => ({ ...prev, isLoading: false }));
        }
      } catch (error) {
        console.error('Failed to initialize auth state:', error);
        // Clear potentially corrupted data
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
        setState((prev) => ({ ...prev, isLoading: false }));
      }
    };

    initializeAuth();
  }, [isTokenExpired]);

  // Periodically check token expiration
  useEffect(() => {
    if (!state.isAuthenticated || !state.token) return;

    const checkTokenExpiration = () => {
      if (state.token && isTokenExpired(state.token)) {
        // Token expired, log out
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
        setState({
          user: null,
          token: null,
          isAuthenticated: false,
          isLoading: false,
          error: 'Your session has expired. Please log in again.',
          fieldErrors: {},
          lastErrorTimestamp: Date.now(),
        });
      }
    };

    // Check every 5 minutes
    const interval = setInterval(checkTokenExpiration, 5 * 60 * 1000);

    return () => clearInterval(interval);
  }, [state.isAuthenticated, state.token, isTokenExpired]);

  const login = useCallback(async (credentials: LoginRequest): Promise<boolean> => {
    setState((prev) => ({
      ...prev,
      isLoading: true,
      error: null,
      fieldErrors: {},
      lastErrorTimestamp: null,
    }));

    try {
      const response: AuthResponse = await authService.login(credentials);

      localStorage.setItem(TOKEN_KEY, response.token);
      localStorage.setItem(USER_KEY, JSON.stringify(response.user));

      setState({
        user: response.user,
        token: response.token,
        isAuthenticated: true,
        isLoading: false,
        error: null,
        fieldErrors: {},
        lastErrorTimestamp: null,
      });

      return true;
    } catch (error: any) {
      let errorMessage = 'Login failed';
      const fieldErrors: Record<string, string> = {};

      if (error?.errors) {
        // Handle field-specific errors from API
        // errors is Record<string, string[]> from API
        Object.keys(error.errors).forEach((field) => {
          const messages = error.errors[field];
          if (Array.isArray(messages) && messages.length > 0) {
            fieldErrors[field] = messages[0]; // Take first error message
          } else if (typeof messages === 'string') {
            fieldErrors[field] = messages;
          }
        });
      }

      if (error instanceof Error) {
        errorMessage = error.message;
      } else if (error?.message) {
        errorMessage = error.message;
      }

      // For login, don't reveal if email exists (security best practice)
      if (errorMessage.toLowerCase().includes('invalid') || errorMessage.toLowerCase().includes('credentials')) {
        errorMessage = 'Invalid email or password';
      }

      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: errorMessage,
        fieldErrors,
        lastErrorTimestamp: Date.now(),
      }));
      return false;
    }
  }, []);

  const register = useCallback(async (userData: RegisterRequest): Promise<boolean> => {
    setState((prev) => ({
      ...prev,
      isLoading: true,
      error: null,
      fieldErrors: {},
      lastErrorTimestamp: null,
    }));

    try {
      const response: AuthResponse = await authService.register(userData);

      localStorage.setItem(TOKEN_KEY, response.token);
      localStorage.setItem(USER_KEY, JSON.stringify(response.user));

      setState({
        user: response.user,
        token: response.token,
        isAuthenticated: true,
        isLoading: false,
        error: null,
        fieldErrors: {},
        lastErrorTimestamp: null,
      });

      return true;
    } catch (error: any) {
      let errorMessage = 'Registration failed';
      const fieldErrors: Record<string, string> = {};

      if (error?.errors) {
        // Handle field-specific errors from API
        // errors is Record<string, string[]> from API
        Object.keys(error.errors).forEach((field) => {
          const messages = error.errors[field];
          if (Array.isArray(messages) && messages.length > 0) {
            fieldErrors[field] = messages[0]; // Take first error message
          } else if (typeof messages === 'string') {
            fieldErrors[field] = messages;
          }
        });
      }

      if (error instanceof Error) {
        errorMessage = error.message;
      } else if (error?.message) {
        errorMessage = error.message;
      }

      // Handle rate limiting
      if (error?.status === 429 || errorMessage.toLowerCase().includes('rate limit')) {
        errorMessage = 'Too many attempts. Please try again later.';
      }

      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: errorMessage,
        fieldErrors,
        lastErrorTimestamp: Date.now(),
      }));
      return false;
    }
  }, []);

  const logout = useCallback(async (): Promise<void> => {
    setState((prev) => ({ ...prev, isLoading: true }));

    try {
      await authService.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Always clear local state regardless of API call success
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);

      setState({
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
        fieldErrors: {},
        lastErrorTimestamp: null,
      });
    }
  }, []);

  const refreshUser = useCallback(async (): Promise<void> => {
    if (!state.isAuthenticated) return;

    setState((prev) => ({ ...prev, isLoading: true }));

    try {
      const user: UserResponse = await authService.getCurrentUser();
      localStorage.setItem(USER_KEY, JSON.stringify(user));

      setState((prev) => ({
        ...prev,
        user,
        isLoading: false,
        error: null,
      }));
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to refresh user';
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: errorMessage,
      }));
    }
  }, [state.isAuthenticated]);

  const clearError = useCallback(() => {
    setState((prev) => ({
      ...prev,
      error: null,
      fieldErrors: {},
      lastErrorTimestamp: null,
    }));
  }, []);

  return {
    ...state,
    login,
    register,
    logout,
    refreshUser,
    clearError,
  };
};
