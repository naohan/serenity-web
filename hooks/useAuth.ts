/**
 * Authentication hook for Serenity Web
 */

'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { login as authLogin, register as authRegister, logout as authLogout, isAuthenticated } from '@/lib/auth';
import { googleLogin as authGoogleLogin } from '@/lib/authGoogle';
import type { LoginRequest, RegisterRequest, AuthResponse, User } from '@/lib/types';

interface UseAuthReturn {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (credentials: LoginRequest) => Promise<AuthResponse>;
  register: (data: RegisterRequest) => Promise<AuthResponse>;
  googleLogin: (idToken: string) => Promise<AuthResponse>;
  logout: () => void;
  clearError: () => void;
  refreshUser: () => Promise<void>;
}

export function useAuth(): UseAuthReturn {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Decode JWT token to get user data
  const decodeToken = useCallback((token: string): User | null => {
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split('')
          .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );
      const payload = JSON.parse(jsonPayload);
      
      // El backend usa ClaimTypes que se serializan como:
      // - ClaimTypes.NameIdentifier → "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier" o "sub"
      // - ClaimTypes.Email → "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress" o "email"
      // - ClaimTypes.Name → "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name" o "name"
      // - "role" → "role"
      
      const userId = payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'] 
        || payload.sub 
        || payload.nameidentifier 
        || payload.userId 
        || payload.id 
        || 0;
      
      const email = payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress']
        || payload.email
        || payload.Email
        || '';
      
      const fullName = payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name']
        || payload.name
        || payload.Name
        || '';
      
      const roleStr = payload.role || payload.Role || '0';
      const role = typeof roleStr === 'string' ? parseInt(roleStr, 10) : roleStr;
      
      const nameParts = fullName.split(' ');
      const firstName = nameParts[0] || '';
      const lastName = nameParts.slice(1).join(' ') || '';
      
      return {
        id: typeof userId === 'string' ? parseInt(userId, 10) : userId,
        email: email,
        firstName: firstName,
        lastName: lastName,
        role: isNaN(role) ? 0 : role,
      };
    } catch (error) {
      console.error('Error decoding token:', error);
      return null;
    }
  }, []);

  // Check authentication status on mount
  useEffect(() => {
    const checkAuth = async () => {
      try {
        if (typeof window !== 'undefined') {
          const storedToken = localStorage.getItem('serenity_auth_token');
          const authenticated = isAuthenticated();
          
          setToken(storedToken);
          
          // Si hay token, decodificarlo para obtener datos del usuario
          if (authenticated && storedToken) {
            const userData = decodeToken(storedToken);
            if (userData) {
              setUser(userData);
            }
          }
        }
      } catch (err) {
        console.error('Auth check error:', err);
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, [decodeToken]);

  const login = useCallback(async (credentials: LoginRequest): Promise<AuthResponse> => {
    try {
      setIsLoading(true);
      setError(null);
      const response: AuthResponse = await authLogin(credentials);
      if (response) {
        setUser(response.user || null);
        setToken(response.token || null);
      }
      return response;
    } catch (err: any) {
      const errorMessage = err?.message || 'Error al iniciar sesión';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const register = useCallback(async (data: RegisterRequest): Promise<AuthResponse> => {
    try {
      setIsLoading(true);
      setError(null);
      const response: AuthResponse = await authRegister(data);
      if (response) {
        setUser(response.user || null);
        setToken(response.token || null);
      }
      return response;
    } catch (err: any) {
      const errorMessage = err?.message || 'Error al registrar usuario';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const googleLogin = useCallback(async (idToken: string): Promise<AuthResponse> => {
    try {
      setIsLoading(true);
      setError(null);
      const response: AuthResponse = await authGoogleLogin(idToken);
      if (response) {
        setUser(response.user || null);
        setToken(response.token || null);
      }
      return response;
    } catch (err: any) {
      const errorMessage = err?.message || 'Error al autenticar con Google';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    try {
      authLogout();
      setUser(null);
      setToken(null);
      setError(null);
      // Redirigir a la página de login
      router.push('/login');
    } catch (err) {
      console.error('Error al cerrar sesión:', err);
      // Aún así, intentar redirigir
      router.push('/login');
    }
  }, [router]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      if (typeof window !== 'undefined') {
        const storedToken = localStorage.getItem('serenity_auth_token');
        if (storedToken) {
          const userData = decodeToken(storedToken);
          if (userData) {
            setUser(userData);
          }
        }
      }
    } catch (err) {
      console.error('Error refreshing user:', err);
    }
  }, [decodeToken]);

  return {
    user,
    token,
    isAuthenticated: isAuthenticated(),
    isLoading,
    error,
    login,
    register,
    googleLogin,
    logout,
    clearError,
    refreshUser,
  };
}

