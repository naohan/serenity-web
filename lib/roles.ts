/**
 * Role utilities for Serenity Web
 */

import { UserRole } from './types';

/**
 * Get role name from role number
 */
export function getRoleName(role?: number): string {
  switch (role) {
    case UserRole.PATIENT:
      return 'Paciente';
    case UserRole.PSYCHOLOGIST:
      return 'Psicólogo';
    case UserRole.ADMIN:
      return 'Administrador';
    case UserRole.TRAINER:
      return 'Entrenador';
    default:
      return 'Usuario';
  }
}

/**
 * Get dashboard route based on role
 */
export function getDashboardRoute(role?: number): string {
  switch (role) {
    case UserRole.PATIENT:
      return '/dashboard/patient-home';
    case UserRole.PSYCHOLOGIST:
      return '/dashboard/psychologist-home';
    case UserRole.ADMIN:
      return '/dashboard/admin-home';
    case UserRole.TRAINER:
      return '/dashboard/trainer-home';
    default:
      return '/dashboard';
  }
}

/**
 * Check if user has admin role
 */
export function isAdmin(role?: number): boolean {
  return role === UserRole.ADMIN;
}

/**
 * Check if user is psychologist
 */
export function isPsychologist(role?: number): boolean {
  return role === UserRole.PSYCHOLOGIST;
}

/**
 * Check if user is patient
 */
export function isPatient(role?: number): boolean {
  return role === UserRole.PATIENT;
}

/**
 * Check if user is trainer
 */
export function isTrainer(role?: number): boolean {
  return role === UserRole.TRAINER;
}

