/**
 * Authentication Service
 *
 * Handles authentication operations including login, registration, logout,
 * and user session management.
 */

import apiClient, { ApiResponse } from './api.ts';

// Type definitions matching backend
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  first_name?: string;
  last_name?: string;
}

export interface UserResponse {
  id: string;
  email: string;
  first_name?: string;
  last_name?: string;
  created_at: string;
  updated_at: string;
}

export interface AuthResponse {
  user: UserResponse;
  token: string;
  message: string;
}

export interface LoginResponse extends ApiResponse<AuthResponse> {}
export interface RegisterResponse extends ApiResponse<AuthResponse> {}
export interface CurrentUserResponse extends ApiResponse<UserResponse> {}

/**
 * Authentication service class
 */
class AuthService {
  /**
   * Check if user is currently authenticated
   */
  isAuthenticated(): boolean {
    const token = localStorage.getItem('todolou_token');
    if (!token) return false;

    try {
      // Basic token validation - decode to check expiration
      const payload = JSON.parse(atob(token.split('.')[1]));
      const currentTime = Date.now() / 1000;

      return payload.exp > currentTime;
    } catch (error) {
      // Invalid token format
      return false;
    }
  }

  /**
   * Get stored authentication token
   */
  getToken(): string | null {
    return localStorage.getItem('todolou_token');
  }

  /**
   * Store authentication token
   */
  private setToken(token: string): void {
    localStorage.setItem('todolou_token', token);
  }

  /**
   * Remove authentication token
   */
  private removeToken(): void {
    localStorage.removeItem('todolou_token');
  }

  /**
   * Store user data in localStorage
   */
  private setUser(user: UserResponse): void {
    localStorage.setItem('todolou_user', JSON.stringify(user));
  }

  /**
   * Get stored user data
   */
  getUser(): UserResponse | null {
    const userData = localStorage.getItem('todolou_user');
    if (!userData) return null;

    try {
      return JSON.parse(userData);
    } catch (error) {
      return null;
    }
  }

  /**
   * Remove stored user data
   */
  private removeUser(): void {
    localStorage.removeItem('todolou_user');
  }

  /**
   * Login user with email and password
   */
  async login(credentials: LoginRequest): Promise<AuthResponse> {
    const response = await apiClient.post<LoginResponse>('/auth/login', credentials);

    if (response.success && response.data) {
      const { user, token } = response.data;

      // Store authentication data
      this.setToken(token);
      this.setUser(user);

      return response.data;
    }

    throw new Error(response.message || 'Login failed');
  }

  /**
   * Register new user
   */
  async register(userData: RegisterRequest): Promise<AuthResponse> {
    const response = await apiClient.post<RegisterResponse>('/auth/register', userData);

    if (response.success && response.data) {
      const { user, token } = response.data;

      // Store authentication data
      this.setToken(token);
      this.setUser(user);

      return response.data;
    }

    throw new Error(response.message || 'Registration failed');
  }

  /**
   * Logout current user
   */
  async logout(): Promise<void> {
    try {
      // Call logout endpoint (optional - doesn't require token to be valid)
      await apiClient.post('/auth/logout');
    } catch (error) {
      // Logout on backend might fail, but we still want to clear local data
      console.warn('Backend logout failed, clearing local session anyway');
    }

    // Clear local authentication data
    this.removeToken();
    this.removeUser();
  }

  /**
   * Get current user information
   */
  async getCurrentUser(): Promise<UserResponse> {
    const response = await apiClient.get<CurrentUserResponse>('/auth/me');

    if (response.success && response.data) {
      // Update stored user data
      this.setUser(response.data);
      return response.data;
    }

    throw new Error(response.message || 'Failed to get current user');
  }

  /**
   * Refresh user data from server
   */
  async refreshUser(): Promise<UserResponse> {
    return this.getCurrentUser();
  }

  /**
   * Clear all authentication data
   */
  clearSession(): void {
    this.removeToken();
    this.removeUser();
  }
}

// Export singleton instance
export const authService = new AuthService();
export default authService;
