/**
 * API Client for Serenity Backend
 * Handles JWT authentication, error handling, and request/response interceptors
 */

import { apiRoutes } from './apiRoutes';
import type { ApiError } from './types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'https://serenity-9svt.onrender.com/api';

// Token storage key
const TOKEN_KEY = 'serenity_auth_token';

class ApiClient {
  private baseURL: string;

  constructor(baseURL: string = API_BASE_URL) {
    this.baseURL = baseURL;
  }

  /**
   * Get stored JWT token
   */
  private getToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(TOKEN_KEY);
  }

  /**
   * Store JWT token
   */
  setToken(token: string): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(TOKEN_KEY, token);
  }

  /**
   * Remove JWT token
   */
  removeToken(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(TOKEN_KEY);
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  /**
   * Handle API errors
   */
  private handleError(error: unknown): never {
    if (error instanceof Error) {
      // Network error
      if (error.message.includes('Failed to fetch')) {
        throw {
          message: 'No se pudo conectar con el servidor. Verifica tu conexión a internet.',
          statusCode: 0,
        } as ApiError;
      }

      // Try to parse JSON error
      try {
        const parsed = JSON.parse(error.message);
        throw parsed as ApiError;
      } catch {
        throw {
          message: error.message || 'Ha ocurrido un error inesperado',
          statusCode: 500,
        } as ApiError;
      }
    }

    throw {
      message: 'Ha ocurrido un error inesperado',
      statusCode: 500,
    } as ApiError;
  }

  /**
   * Build request headers
   */
  private getHeaders(includeAuth: boolean = true): HeadersInit {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    };

    if (includeAuth) {
      const token = this.getToken();
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
    }

    return headers;
  }

  /**
   * Make HTTP request
   */
  private async request<T>(
    url: string,
    options: RequestInit = {},
    requireAuth: boolean = true
  ): Promise<T> {
    const token = requireAuth ? this.getToken() : null;
    
    // If auth is required but token is missing, throw error
    if (requireAuth && !token) {
      throw {
        message: 'No autorizado. Por favor inicia sesión.',
        statusCode: 401,
      } as ApiError;
    }

    const config: RequestInit = {
      ...options,
      headers: {
        ...this.getHeaders(requireAuth),
        ...options.headers,
      },
    };

    try {
      const response = await fetch(url, config);

      // Handle 401 Unauthorized - token expired or invalid
      if (response.status === 401) {
        this.removeToken();
        if (typeof window !== 'undefined') {
          window.location.href = '/login';
        }
        throw {
          message: 'Tu sesión ha expirado. Por favor inicia sesión nuevamente.',
          statusCode: 401,
        } as ApiError;
      }

      // Handle other error statuses
      if (!response.ok) {
        let errorData: ApiError;
        try {
          errorData = await response.json();
        } catch {
          errorData = {
            message: `Error ${response.status}: ${response.statusText}`,
            statusCode: response.status,
          };
        }
        throw errorData;
      }

      // Handle empty responses (204 No Content)
      if (response.status === 204 || response.headers.get('content-length') === '0') {
        return {} as T;
      }

      // Parse JSON response
      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        return await response.json();
      }

      return {} as T;
    } catch (error) {
      this.handleError(error);
    }
  }

  /**
   * GET request
   */
  async get<T>(url: string, requireAuth: boolean = true): Promise<T> {
    return this.request<T>(url, { method: 'GET' }, requireAuth);
  }

  /**
   * POST request
   */
  async post<T>(url: string, data?: unknown, requireAuth: boolean = true): Promise<T> {
    return this.request<T>(
      url,
      {
        method: 'POST',
        body: data ? JSON.stringify(data) : undefined,
      },
      requireAuth
    );
  }

  /**
   * PUT request
   */
  async put<T>(url: string, data?: unknown, requireAuth: boolean = true): Promise<T> {
    return this.request<T>(
      url,
      {
        method: 'PUT',
        body: data ? JSON.stringify(data) : undefined,
      },
      requireAuth
    );
  }

  /**
   * DELETE request
   */
  async delete<T>(url: string, requireAuth: boolean = true): Promise<T> {
    return this.request<T>(url, { method: 'DELETE' }, requireAuth);
  }
}

// Export singleton instance
export const apiClient = new ApiClient();

// Export class for custom instances if needed
export { ApiClient };

