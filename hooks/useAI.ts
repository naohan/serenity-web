/**
 * AI hooks for insights, trends, and analysis
 */

'use client';

import { useState, useCallback } from 'react';
import { apiClient } from '@/lib/apiClient';
import { apiRoutes } from '@/lib/apiRoutes';
import type { TrendsQuery, TrendData } from '@/lib/types';

interface UseAIReturn {
  isLoading: boolean;
  error: string | null;
  generateInsights: (patientId: number, dateRange?: { startDate: string; endDate: string }) => Promise<any>;
  analyzeNotes: (notes: string[]) => Promise<any>;
  getTrends: (patientId: number, query?: TrendsQuery) => Promise<TrendData[]>;
  getInsights: (patientId: number) => Promise<any>;
  clearError: () => void;
}

export function useAI(): UseAIReturn {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generateInsights = useCallback(async (
    patientId: number,
    dateRange?: { startDate: string; endDate: string }
  ) => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await apiClient.post(
        apiRoutes.ai.generateInsights(patientId),
        dateRange ? { dateRange } : {}
      );
      return data;
    } catch (err: any) {
      const errorMessage = err?.message || 'Error al generar insights';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const analyzeNotes = useCallback(async (notes: string[]) => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await apiClient.post(apiRoutes.ai.analyzeNotes(), { notes });
      return data;
    } catch (err: any) {
      const errorMessage = err?.message || 'Error al analizar notas';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const getTrends = useCallback(async (patientId: number, query?: TrendsQuery) => {
    try {
      setIsLoading(true);
      setError(null);
      const url = apiRoutes.ai.getTrends(patientId, query?.startDate, query?.endDate);
      const data = await apiClient.get<TrendData[]>(url);
      return data;
    } catch (err: any) {
      const errorMessage = err?.message || 'Error al obtener tendencias';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const getInsights = useCallback(async (patientId: number) => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await apiClient.get(apiRoutes.ai.getInsights(patientId));
      return data;
    } catch (err: any) {
      const errorMessage = err?.message || 'Error al obtener insights';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    isLoading,
    error,
    generateInsights,
    analyzeNotes,
    getTrends,
    getInsights,
    clearError,
  };
}

