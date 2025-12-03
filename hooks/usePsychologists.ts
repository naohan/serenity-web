/**
 * Psychologists hook for CRUD operations
 */

'use client';

import { useGenericCRUD } from './useGenericCRUD';
import { apiRoutes } from '@/lib/apiRoutes';
import type { Psychologist } from '@/lib/types';

export function usePsychologists() {
  return useGenericCRUD<Psychologist>({
    baseRoute: apiRoutes.psychologists,
    resourceName: 'psicólogo',
  });
}

