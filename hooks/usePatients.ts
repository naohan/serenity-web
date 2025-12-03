/**
 * Patients hook for CRUD operations
 */

'use client';

import { useState, useCallback } from 'react';
import { apiClient } from '@/lib/apiClient';
import { apiRoutes } from '@/lib/apiRoutes';
import type { Patient, ApiError } from '@/lib/types';

interface UsePatientsReturn {
  patients: Patient[];
  patient: Patient | null;
  isLoading: boolean;
  error: string | null;
  fetchPatients: () => Promise<void>;
  fetchPatient: (id: number) => Promise<void>;
  createPatient: (data: Partial<Patient>) => Promise<Patient>;
  updatePatient: (id: number, data: Partial<Patient>) => Promise<Patient>;
  deletePatient: (id: number) => Promise<void>;
  clearError: () => void;
  clearPatient: () => void;
}

export function usePatients(): UsePatientsReturn {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [patient, setPatient] = useState<Patient | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchPatients = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await apiClient.get<Patient[]>(apiRoutes.patients.getAll());
      setPatients(data);
    } catch (err: any) {
      const errorMessage = err?.message || 'Error al cargar pacientes';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchPatient = useCallback(async (id: number) => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await apiClient.get<Patient>(apiRoutes.patients.getById(id));
      setPatient(data);
    } catch (err: any) {
      const errorMessage = err?.message || 'Error al cargar paciente';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createPatient = useCallback(async (data: Partial<Patient>): Promise<Patient> => {
    try {
      setIsLoading(true);
      setError(null);
      const newPatient = await apiClient.post<Patient>(apiRoutes.patients.create(), data);
      setPatients((prev) => [...prev, newPatient]);
      return newPatient;
    } catch (err: any) {
      const errorMessage = err?.message || 'Error al crear paciente';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updatePatient = useCallback(async (id: number, data: Partial<Patient>): Promise<Patient> => {
    try {
      setIsLoading(true);
      setError(null);
      const updatedPatient = await apiClient.put<Patient>(apiRoutes.patients.update(id), data);
      setPatients((prev) => prev.map((p) => (p.id === id ? updatedPatient : p)));
      if (patient?.id === id) {
        setPatient(updatedPatient);
      }
      return updatedPatient;
    } catch (err: any) {
      const errorMessage = err?.message || 'Error al actualizar paciente';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [patient]);

  const deletePatient = useCallback(async (id: number) => {
    try {
      setIsLoading(true);
      setError(null);
      await apiClient.delete(apiRoutes.patients.delete(id));
      setPatients((prev) => prev.filter((p) => p.id !== id));
      if (patient?.id === id) {
        setPatient(null);
      }
    } catch (err: any) {
      const errorMessage = err?.message || 'Error al eliminar paciente';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [patient]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const clearPatient = useCallback(() => {
    setPatient(null);
  }, []);

  return {
    patients,
    patient,
    isLoading,
    error,
    fetchPatients,
    fetchPatient,
    createPatient,
    updatePatient,
    deletePatient,
    clearError,
    clearPatient,
  };
}

