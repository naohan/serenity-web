/**
 * Google Authentication utilities for Serenity Web
 */

import { apiClient } from './apiClient';
import { apiRoutes } from './apiRoutes';
import type { AuthResponse } from './types';

/**
 * Google Login with idToken
 * Sends the Google ID token to the backend for validation and authentication
 */
export async function googleLogin(idToken: string): Promise<AuthResponse> {
  try {
    // El backend espera IdToken (con mayúscula) según GoogleLoginRequest.cs
    // Usar apiClient para mantener consistencia y manejo de errores
    const data = await apiClient.post<any>(
      apiRoutes.auth.googleLogin(),
      { IdToken: idToken },
      false // No auth required for Google login
    );

    // El backend devuelve AuthResponse con: Token, ExpiresAtUtc, User
    // Según AuthResponse.cs y GoogleLoginUseCase.cs
    const userData = data.user || data.User || {};
    
    // Dividir el nombre completo en firstName y lastName si es necesario
    const fullName = userData.name || userData.Name || '';
    const nameParts = fullName.split(' ');
    const firstName = nameParts[0] || userData.firstName || userData.FirstName || '';
    const lastName = nameParts.slice(1).join(' ') || userData.lastName || userData.LastName || '';

    const authResponse: AuthResponse = {
      token: data.token || data.Token || '',
      user: {
        id: userData.id || userData.Id || 0,
        email: userData.email || userData.Email || '',
        role: userData.role !== undefined ? userData.role : (userData.Role !== undefined ? userData.Role : 0),
        firstName: firstName,
        lastName: lastName,
        createdAt: userData.createdAt || userData.CreatedAt,
        updatedAt: userData.updatedAt || userData.UpdatedAt,
      },
      expiresIn: data.expiresIn || data.expiresInSeconds,
    };

    if (authResponse.token) {
      apiClient.setToken(authResponse.token);
    }

    return authResponse;
  } catch (error: any) {
    // Manejo específico de errores
    let errorMessage = 'Error al autenticar con Google';
    
    // Error de conexión (backend no disponible)
    if (error?.statusCode === 0 || 
        error?.message?.includes('No se pudo conectar') || 
        error?.message?.includes('Failed to fetch') ||
        error?.message?.includes('NetworkError') ||
        error?.message?.includes('ERR_NETWORK')) {
      errorMessage = 'No se pudo conectar con el servidor. Verifica que el backend esté disponible en https://serenity-9svt.onrender.com';
    } else if (error?.statusCode === 404) {
      errorMessage = 'El endpoint de Google Login no está disponible. Verifica que el backend tenga el endpoint /api/Auth/google';
    } else if (error?.statusCode === 401) {
      errorMessage = 'Token de Google inválido o expirado';
    } else if (error?.statusCode === 500) {
      errorMessage = 'Error del servidor al procesar el login con Google';
    } else if (error?.message) {
      errorMessage = error.message;
    }
    
    throw new Error(errorMessage);
  }
}

/**
 * Decode JWT token to get payload (without verification)
 * Only for reading user info from Google token
 */
export function decodeJwt(token: string): any {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch (error) {
    console.error('Error decoding JWT:', error);
    return null;
  }
}

