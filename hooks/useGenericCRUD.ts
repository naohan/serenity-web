/**
 * Generic CRUD hook for API resources
 * Can be used for any CRUD endpoint that follows the standard pattern
 */

'use client';

import { useState, useCallback } from 'react';
import { apiClient } from '@/lib/apiClient';
import type { ApiError } from '@/lib/types';

interface UseGenericCRUDOptions<T> {
  baseRoute: {
    getAll: () => string;
    getById: (id: number) => string;
    create: () => string;
    update: (id: number) => string;
    delete: (id: number) => string;
  };
  resourceName?: string;
}

interface UseGenericCRUDReturn<T> {
  items: T[];
  item: T | null;
  isLoading: boolean;
  error: string | null;
  fetchAll: () => Promise<void>;
  fetchById: (id: number) => Promise<void>;
  create: (data: Partial<T>) => Promise<T>;
  update: (id: number, data: Partial<T>) => Promise<T>;
  remove: (id: number) => Promise<void>;
  clearError: () => void;
  clearItem: () => void;
}

export function useGenericCRUD<T extends { id: number }>(
  options: UseGenericCRUDOptions<T>
): UseGenericCRUDReturn<T> {
  const { baseRoute, resourceName = 'item' } = options;
  const [items, setItems] = useState<T[]>([]);
  const [item, setItem] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchAll = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await apiClient.get<T[]>(baseRoute.getAll());
      setItems(data);
    } catch (err: any) {
      const errorMessage = err?.message || `Error al cargar ${resourceName}s`;
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [baseRoute, resourceName]);

  const fetchById = useCallback(async (id: number) => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await apiClient.get<T>(baseRoute.getById(id));
      setItem(data);
    } catch (err: any) {
      const errorMessage = err?.message || `Error al cargar ${resourceName}`;
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [baseRoute, resourceName]);

  const create = useCallback(async (data: Partial<T>): Promise<T> => {
    try {
      setIsLoading(true);
      setError(null);
      const newItem = await apiClient.post<T>(baseRoute.create(), data);
      setItems((prev) => [...prev, newItem]);
      return newItem;
    } catch (err: any) {
      const errorMessage = err?.message || `Error al crear ${resourceName}`;
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [baseRoute, resourceName]);

  const update = useCallback(async (id: number, data: Partial<T>): Promise<T> => {
    try {
      setIsLoading(true);
      setError(null);
      const updatedItem = await apiClient.put<T>(baseRoute.update(id), data);
      setItems((prev) => prev.map((i) => (i.id === id ? updatedItem : i)));
      if (item?.id === id) {
        setItem(updatedItem);
      }
      return updatedItem;
    } catch (err: any) {
      const errorMessage = err?.message || `Error al actualizar ${resourceName}`;
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [baseRoute, resourceName, item]);

  const remove = useCallback(async (id: number) => {
    try {
      setIsLoading(true);
      setError(null);
      await apiClient.delete(baseRoute.delete(id));
      setItems((prev) => prev.filter((i) => i.id !== id));
      if (item?.id === id) {
        setItem(null);
      }
    } catch (err: any) {
      const errorMessage = err?.message || `Error al eliminar ${resourceName}`;
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [baseRoute, resourceName, item]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const clearItem = useCallback(() => {
    setItem(null);
  }, []);

  return {
    items,
    item,
    isLoading,
    error,
    fetchAll,
    fetchById,
    create,
    update,
    remove,
    clearError,
    clearItem,
  };
}

