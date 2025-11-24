/**
 * API Client Service
 *
 * Base API client with request/response interceptors, error handling,
 * token management, and timeout configuration.
 */

export interface ApiResponse<T = any> {
  data: T;
  message?: string;
  success: boolean;
}

export interface ApiError {
  message: string;
  status: number;
  errors?: Record<string, string[]>;
}

class ApiClient {
  private baseURL: string;
  private timeout: number;
  private requestInterceptor?: (config: RequestInit) => Promise<RequestInit>;
  private responseInterceptor?: (response: Response) => Promise<Response>;

  constructor(baseURL: string, timeout = 10000) {
    this.baseURL = baseURL;
    this.timeout = timeout;
  }

  /**
   * Set request interceptor for modifying requests before they're sent
   */
  setRequestInterceptor(interceptor: (config: RequestInit) => Promise<RequestInit>) {
    this.requestInterceptor = interceptor;
  }

  /**
   * Set response interceptor for processing responses
   */
  setResponseInterceptor(interceptor: (response: Response) => Promise<Response>) {
    this.responseInterceptor = interceptor;
  }

  /**
   * Get authorization header from localStorage
   */
  private getAuthHeader(): string | null {
    const token = localStorage.getItem('todolou_token');
    return token ? `Bearer ${token}` : null;
  }

  /**
   * Create a timeout promise that rejects after the specified time
   */
  private createTimeoutPromise(timeout: number): Promise<never> {
    return new Promise((_, reject) => {
      setTimeout(() => reject(new Error('Request timeout')), timeout);
    });
  }

  /**
   * Handle API errors consistently
   */
  private async handleApiError(response: Response): Promise<never> {
    let errorData: any = {};

    try {
      errorData = await response.json();
    } catch (e) {
      // If response is not JSON, create a generic error
      errorData = { message: 'An error occurred' };
    }

    const apiError: ApiError = {
      message: errorData.message || 'An error occurred',
      status: response.status,
      errors: errorData.errors,
    };

    throw apiError;
  }

  /**
   * Make an HTTP request
   */
  private async makeRequest<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;

    // Prepare headers
    const headers = new Headers(options.headers);
    headers.set('Content-Type', 'application/json');

    // Add authorization header if available
    const authHeader = this.getAuthHeader();
    if (authHeader) {
      headers.set('Authorization', authHeader);
    }

    // Prepare request config
    const config: RequestInit = {
      ...options,
      headers,
    };

    // Apply request interceptor if set
    let finalConfig = config;
    if (this.requestInterceptor) {
      finalConfig = await this.requestInterceptor(config);
    }

    // Make the request with timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);

    try {
      finalConfig.signal = controller.signal;

      const response = await fetch(url, finalConfig);
      clearTimeout(timeoutId);

      // Apply response interceptor if set
      const finalResponse = this.responseInterceptor
        ? await this.responseInterceptor(response)
        : response;

      // Handle non-2xx responses
      if (!finalResponse.ok) {
        await this.handleApiError(finalResponse);
      }

      // Parse JSON response
      const data = await finalResponse.json();
      return data;
    } catch (error) {
      clearTimeout(timeoutId);

      // Handle network errors, timeouts, etc.
      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          throw new Error('Request timeout');
        }
        throw error;
      }

      throw new Error('Network error');
    }
  }

  /**
   * GET request
   */
  async get<T>(endpoint: string, params?: Record<string, string>): Promise<T> {
    const url = params ? `${endpoint}?${new URLSearchParams(params)}` : endpoint;
    return this.makeRequest<T>(url, { method: 'GET' });
  }

  /**
   * POST request
   */
  async post<T>(endpoint: string, data?: any): Promise<T> {
    return this.makeRequest<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  /**
   * PUT request
   */
  async put<T>(endpoint: string, data?: any): Promise<T> {
    return this.makeRequest<T>(endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  /**
   * DELETE request
   */
  async delete<T>(endpoint: string, params?: Record<string, string>): Promise<T> {
    const url = params ? `${endpoint}?${new URLSearchParams(params)}` : endpoint;
    return this.makeRequest<T>(url, { method: 'DELETE' });
  }

  /**
   * PATCH request
   */
  async patch<T>(endpoint: string, data?: any): Promise<T> {
    return this.makeRequest<T>(endpoint, {
      method: 'PATCH',
      body: data ? JSON.stringify(data) : undefined,
    });
  }
}

// Create and export the API client instance
const apiClient = new ApiClient(import.meta.env.VITE_API_URL || 'http://localhost:3001', 10000);

// Set up request interceptor for token management and common headers
apiClient.setRequestInterceptor(async (config) => {
  // Add any additional headers or request modifications here
  return config;
});

// Set up response interceptor for common response processing
apiClient.setResponseInterceptor(async (response) => {
  // Add any response processing logic here
  return response;
});

export default apiClient;
