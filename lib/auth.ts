/**
 * Authentication utilities for Serenity Web
 */

import { apiClient } from './apiClient';
import { apiRoutes } from './apiRoutes';
import type { LoginRequest, RegisterRequest, AuthResponse, User } from './types';

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
}

/**
 * Login user
 */
export async function login(credentials: LoginRequest): Promise<AuthResponse> {
  const response = await apiClient.post<any>(
    apiRoutes.auth.login(),
    credentials,
    false // No auth required for login
  );

  // El backend devuelve AuthResponse con: token, expiresAtUtc, user
  // UserDto tiene: id, name, email, role, isActive, avatarUrl, googleId, createdAt
  // ASP.NET Core serializa en camelCase por defecto
  const userData = response.user || response.User || {};
  
  // Dividir el nombre completo en firstName y lastName si es necesario
  const fullName = userData.name || userData.Name || '';
  const nameParts = fullName.split(' ');
  const firstName = nameParts[0] || userData.firstName || userData.FirstName || '';
  const lastName = nameParts.slice(1).join(' ') || userData.lastName || userData.LastName || '';

  const authResponse: AuthResponse = {
    token: response.token || response.Token || response.accessToken || response.jwt || '',
    user: {
      id: userData.id || userData.Id || 0,
      email: userData.email || userData.Email || credentials.email,
      role: userData.role !== undefined ? userData.role : (userData.Role !== undefined ? userData.Role : 0),
      firstName: firstName,
      lastName: lastName,
      createdAt: userData.createdAt || userData.CreatedAt,
      updatedAt: userData.updatedAt || userData.UpdatedAt,
    },
    expiresIn: response.expiresIn || response.expiresInSeconds,
  };

  if (authResponse.token) {
    apiClient.setToken(authResponse.token);
  }

  return authResponse;
}

/**
 * Register new user
 * El backend devuelve solo UserDto (sin token), así que después del registro
 * hacemos login automáticamente para obtener el token
 */
export async function register(data: RegisterRequest): Promise<AuthResponse> {
  // El backend espera: Name (string completo), Email, Password, Role
  // Combinar firstName y lastName en Name
  const fullName = [data.firstName, data.lastName].filter(Boolean).join(' ').trim() || data.firstName || data.lastName || '';
  
  if (!fullName) {
    throw new Error('El nombre es obligatorio');
  }

  // Preparar el request para el backend
  const registerData = {
    name: fullName,
    email: data.email,
    password: data.password,
    role: data.role !== undefined ? data.role : 0, // Por defecto Patient
  };

  // Registrar el usuario
  const response = await apiClient.post<any>(
    apiRoutes.auth.register(),
    registerData,
    false // No auth required for register
  );

  // El backend devuelve solo UserDto (no AuthResponse)
  // Necesitamos hacer login para obtener el token
  const userData = response || {};
  
  // Dividir el nombre completo en firstName y lastName
  const nameParts = fullName.split(' ');
  const firstName = nameParts[0] || '';
  const lastName = nameParts.slice(1).join(' ') || '';

  // Hacer login automáticamente después del registro
  try {
    const loginResponse = await login({
      email: data.email,
      password: data.password,
    });

    return loginResponse;
  } catch (loginError: any) {
    // Si el login falla, devolver la información del usuario sin token
    // Esto puede pasar si hay un delay en la base de datos
    throw new Error(`Registro exitoso, pero no se pudo iniciar sesión automáticamente: ${loginError.message}`);
  }
}

/**
 * Logout user
 */
export function logout(): void {
  apiClient.removeToken();
}

/**
 * Check if user is authenticated
 */
export function isAuthenticated(): boolean {
  return apiClient.isAuthenticated();
}

/**
 * Get current token
 */
export function getToken(): string | null {
  return apiClient.isAuthenticated() ? localStorage.getItem('serenity_auth_token') : null;
}

