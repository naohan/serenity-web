/**
 * Appointments hook for CRUD operations
 */

'use client';

import { useState, useCallback } from 'react';
import { apiClient } from '@/lib/apiClient';
import { apiRoutes } from '@/lib/apiRoutes';
import type { Appointment, ApiError } from '@/lib/types';

interface UseAppointmentsReturn {
  appointments: Appointment[];
  appointment: Appointment | null;
  isLoading: boolean;
  error: string | null;
  fetchAppointments: () => Promise<void>;
  fetchAppointment: (id: number) => Promise<void>;
  createAppointment: (data: Partial<Appointment>) => Promise<Appointment>;
  updateAppointment: (id: number, data: Partial<Appointment>) => Promise<Appointment>;
  deleteAppointment: (id: number) => Promise<void>;
  clearError: () => void;
  clearAppointment: () => void;
}

export function useAppointments(): UseAppointmentsReturn {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [appointment, setAppointment] = useState<Appointment | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchAppointments = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await apiClient.get<Appointment[]>(apiRoutes.appointments.getAll());
      setAppointments(data);
    } catch (err: any) {
      const errorMessage = err?.message || 'Error al cargar citas';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchAppointment = useCallback(async (id: number) => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await apiClient.get<Appointment>(apiRoutes.appointments.getById(id));
      setAppointment(data);
    } catch (err: any) {
      const errorMessage = err?.message || 'Error al cargar cita';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createAppointment = useCallback(async (data: Partial<Appointment>): Promise<Appointment> => {
    try {
      setIsLoading(true);
      setError(null);
      const newAppointment = await apiClient.post<Appointment>(apiRoutes.appointments.create(), data);
      setAppointments((prev) => [...prev, newAppointment]);
      return newAppointment;
    } catch (err: any) {
      const errorMessage = err?.message || 'Error al crear cita';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updateAppointment = useCallback(async (id: number, data: Partial<Appointment>): Promise<Appointment> => {
    try {
      setIsLoading(true);
      setError(null);
      const updatedAppointment = await apiClient.put<Appointment>(apiRoutes.appointments.update(id), data);
      setAppointments((prev) => prev.map((a) => (a.id === id ? updatedAppointment : a)));
      if (appointment?.id === id) {
        setAppointment(updatedAppointment);
      }
      return updatedAppointment;
    } catch (err: any) {
      const errorMessage = err?.message || 'Error al actualizar cita';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [appointment]);

  const deleteAppointment = useCallback(async (id: number) => {
    try {
      setIsLoading(true);
      setError(null);
      await apiClient.delete(apiRoutes.appointments.delete(id));
      setAppointments((prev) => prev.filter((a) => a.id !== id));
      if (appointment?.id === id) {
        setAppointment(null);
      }
    } catch (err: any) {
      const errorMessage = err?.message || 'Error al eliminar cita';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [appointment]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const clearAppointment = useCallback(() => {
    setAppointment(null);
  }, []);

  return {
    appointments,
    appointment,
    isLoading,
    error,
    fetchAppointments,
    fetchAppointment,
    createAppointment,
    updateAppointment,
    deleteAppointment,
    clearError,
    clearAppointment,
  };
}

