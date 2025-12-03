/**
 * Daily Moods hook for CRUD operations
 */

'use client';

import { useState, useCallback } from 'react';
import { apiClient } from '@/lib/apiClient';
import { apiRoutes } from '@/lib/apiRoutes';
import type { DailyMood } from '@/lib/types';

interface UseDailyMoodsReturn {
  dailyMoods: DailyMood[];
  dailyMood: DailyMood | null;
  isLoading: boolean;
  error: string | null;
  fetchDailyMoods: () => Promise<void>;
  fetchDailyMood: (id: number) => Promise<void>;
  createDailyMood: (data: Partial<DailyMood>) => Promise<DailyMood>;
  updateDailyMood: (id: number, data: Partial<DailyMood>) => Promise<DailyMood>;
  deleteDailyMood: (id: number) => Promise<void>;
  clearError: () => void;
}

export function useDailyMoods(): UseDailyMoodsReturn {
  const [dailyMoods, setDailyMoods] = useState<DailyMood[]>([]);
  const [dailyMood, setDailyMood] = useState<DailyMood | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchDailyMoods = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await apiClient.get<DailyMood[]>(apiRoutes.dailyMoods.getAll());
      setDailyMoods(data);
    } catch (err: any) {
      setError(err?.message || 'Error al cargar estados de ánimo');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchDailyMood = useCallback(async (id: number) => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await apiClient.get<DailyMood>(apiRoutes.dailyMoods.getById(id));
      setDailyMood(data);
    } catch (err: any) {
      setError(err?.message || 'Error al cargar estado de ánimo');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createDailyMood = useCallback(async (data: Partial<DailyMood>): Promise<DailyMood> => {
    try {
      setIsLoading(true);
      setError(null);
      const newMood = await apiClient.post<DailyMood>(apiRoutes.dailyMoods.create(), data);
      setDailyMoods((prev) => [...prev, newMood]);
      return newMood;
    } catch (err: any) {
      setError(err?.message || 'Error al crear estado de ánimo');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updateDailyMood = useCallback(async (id: number, data: Partial<DailyMood>): Promise<DailyMood> => {
    try {
      setIsLoading(true);
      setError(null);
      const updatedMood = await apiClient.put<DailyMood>(apiRoutes.dailyMoods.update(id), data);
      setDailyMoods((prev) => prev.map((m) => (m.id === id ? updatedMood : m)));
      if (dailyMood?.id === id) {
        setDailyMood(updatedMood);
      }
      return updatedMood;
    } catch (err: any) {
      setError(err?.message || 'Error al actualizar estado de ánimo');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [dailyMood]);

  const deleteDailyMood = useCallback(async (id: number) => {
    try {
      setIsLoading(true);
      setError(null);
      await apiClient.delete(apiRoutes.dailyMoods.delete(id));
      setDailyMoods((prev) => prev.filter((m) => m.id !== id));
      if (dailyMood?.id === id) {
        setDailyMood(null);
      }
    } catch (err: any) {
      setError(err?.message || 'Error al eliminar estado de ánimo');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [dailyMood]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    dailyMoods,
    dailyMood,
    isLoading,
    error,
    fetchDailyMoods,
    fetchDailyMood,
    createDailyMood,
    updateDailyMood,
    deleteDailyMood,
    clearError,
  };
}

