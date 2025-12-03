/**
 * Trainers hook for CRUD operations
 */

'use client';

import { useGenericCRUD } from './useGenericCRUD';
import { apiRoutes } from '@/lib/apiRoutes';
import type { Trainer } from '@/lib/types';

export function useTrainers() {
  return useGenericCRUD<Trainer>({
    baseRoute: apiRoutes.trainers,
    resourceName: 'entrenador',
  });
}

